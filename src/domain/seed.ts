/**
 * Deterministic demo data: 16 completed weeks + the current week so far.
 * All stock is produced through the same domain operations the UI uses,
 * so receipts, production, sales and stock always reconcile.
 */
import { addDays, lastWeeks, today, toISO, parseISO } from './dates';
import { allSkus, bulkKey, r3 } from './inventory';
import { pack, grind, pouchStock, receiveGreen, receivePackaging, roast, sell, sortasi, stockOf } from './ops';
import type { Customer, DB, Form, Settings, Sku, Supplier } from './types';

export const DB_VERSION = 2;

/** Tabel 2 of the proposal: roast bean Arabika 200 g, kg per week */
export const TABLE2 = [20, 18, 21, 19, 22, 20, 19, 21];
const ARABIKA_ROAST_200_FIRST8 = [19, 20, 18, 20, 21, 19, 20, 18];

export function defaultSettings(): Settings {
  return {
    coffeeTypes: [
      { id: 'arabika', name: 'Arabika', code: 'ARA' },
      { id: 'robusta', name: 'Robusta', code: 'ROB' },
      { id: 'liberika', name: 'Liberika', code: 'LIB' },
    ],
    formLabels: { green: 'Green bean', roast: 'Roast bean', ground: 'Bubuk' },
    packs: [
      { id: 'p200', grams: 200 },
      { id: 'p500', grams: 500 },
      { id: 'p1000', grams: 1000 },
    ],
    sortasiDefect: 0.04,
    roastYield: 0.82,
    grindLoss: 0.01,
    shelfLife: { greenMonths: 12, roastWeeks: 8, groundWeeks: 4 },
    nearExpiryDays: 14,
    z: 1.65,
    leadTimeWeeks: 1,
    pricePerKg: {
      arabika: { green: 140000, roast: 260000, ground: 270000 },
      robusta: { green: 75000, roast: 150000, ground: 160000 },
      liberika: { green: 95000, roast: 190000, ground: 200000 },
    },
  };
}

export function defaultSuppliers(): Supplier[] {
  return [
    { id: 'sup-ara', name: 'KT Argopuro Arabika', kind: 'green', typeId: 'arabika', city: 'Panti, Jember', phone: '0812-xxxx-1101', leadTimeDays: 5 },
    { id: 'sup-rob', name: 'UD Tani Makmur Silo', kind: 'green', typeId: 'robusta', city: 'Silo, Jember', phone: '0813-xxxx-2202', leadTimeDays: 3 },
    { id: 'sup-lib', name: 'Koperasi Liberika Tempurejo', kind: 'green', typeId: 'liberika', city: 'Tempurejo, Jember', phone: '0852-xxxx-3303', leadTimeDays: 7 },
    { id: 'sup-kms', name: 'CV Kemas Prima Jember', kind: 'packaging', city: 'Kaliwates, Jember', phone: '0331-xxx-404', leadTimeDays: 4 },
  ];
}

export function defaultCustomers(): Customer[] {
  return [
    { id: 'c-umum', name: 'Konsumen umum (walk-in)', segment: 'retail' },
    { id: 'c-tegal', name: 'Kafe Tegal Boto', segment: 'b2b', phone: '0812-xxxx-0001' },
    { id: 'c-kahur', name: 'Kedai Kahuripan', segment: 'b2b', phone: '0812-xxxx-0002' },
    { id: 'c-seduh', name: 'Rumah Seduh Sumbersari', segment: 'b2b', phone: '0812-xxxx-0003' },
    { id: 'c-ruang', name: 'Kopi Ruang Tengah', segment: 'b2b', phone: '0812-xxxx-0004' },
    { id: 'c-tiga', name: 'Warung Tiga Biji', segment: 'b2b', phone: '0812-xxxx-0005' },
  ];
}

export function emptyDB(): DB {
  return {
    version: DB_VERSION, seededAt: new Date().toISOString(), settings: defaultSettings(), suppliers: defaultSuppliers(),
    customers: defaultCustomers(), lots: [], receipts: [], productions: [], sales: [], movements: [], adjustments: [], seq: {},
  };
}

/* deterministic PRNG */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** base weekly kg per type/form/pack */
const BASE: Record<string, Record<Form, Record<number, number>>> = {
  arabika: { green: { 200: 0.4, 500: 1, 1000: 3 }, roast: { 200: 20, 500: 8, 1000: 14 }, ground: { 200: 6, 500: 4, 1000: 6 } },
  robusta: { green: { 200: 0.6, 500: 1.5, 1000: 4 }, roast: { 200: 4, 500: 6, 1000: 18 }, ground: { 200: 6, 500: 5, 1000: 8 } },
  liberika: { green: { 200: 0.4, 500: 0.5, 1000: 1 }, roast: { 200: 2, 500: 2, 1000: 5 }, ground: { 200: 2, 500: 1.5, 1000: 2 } },
};

/** which cafés buy which SKUs regularly (share of b2b volume) */
const CAFE_PREFS: Record<string, (sku: Sku) => boolean> = {
  'c-tegal': (s) => s.typeId === 'arabika' && s.form !== 'green',
  'c-kahur': (s) => s.typeId === 'robusta' || (s.typeId === 'arabika' && s.form === 'roast'),
  'c-seduh': (s) => s.form === 'roast',
  'c-ruang': (s) => s.form === 'ground' || s.typeId === 'liberika',
  'c-tiga': (s) => s.typeId !== 'liberika' && s.grams >= 500,
};
const CAFE_DAY: Record<string, number> = { 'c-tegal': 0, 'c-kahur': 1, 'c-seduh': 2, 'c-ruang': 3, 'c-tiga': 4 };

/** deliberate over-production of slow movers, so the demo shows near-expiry batches */
const OVERPRODUCE: Record<string, { week: number; extra: number }> = {
  'S|liberika|ground|p500': { week: 13, extra: 12 },
  'S|liberika|roast|p500': { week: 9, extra: 34 },
};

function b2bShare(grams: number) {
  return grams >= 1000 ? 0.85 : grams >= 500 ? 0.55 : 0.12;
}

/** packs demanded per SKU per week (17 entries: 16 completed + current) */
function demandPlan(skus: Sku[], rnd: () => number): Map<string, number[]> {
  const plan = new Map<string, number[]>();
  for (const sku of skus) {
    const base = BASE[sku.typeId]?.[sku.form]?.[sku.grams] ?? 1;
    const kgPer = sku.grams / 1000;
    const weeks: number[] = [];
    for (let w = 0; w < 17; w++) {
      let kg: number;
      if (sku.typeId === 'arabika' && sku.form === 'roast' && sku.grams === 200 && w < 16) {
        kg = w < 8 ? ARABIKA_ROAST_200_FIRST8[w] : TABLE2[w - 8];
      } else {
        const season = 1 + 0.08 * Math.sin((2 * Math.PI * (w + 2)) / 13);
        const noise = 1 + (rnd() - 0.5) * 0.22;
        kg = base * season * noise;
      }
      weeks.push(Math.max(0, Math.round(kg / kgPer)));
    }
    plan.set(sku.key, weeks);
  }
  return plan;
}

const ceilTo = (x: number, step: number) => Math.ceil(x / step - 1e-9) * step;

export function buildSeed(ref = today()): DB {
  const db = emptyDB();
  const s = db.settings;
  const rnd = mulberry32(20251103);
  const skus = allSkus(s);
  const plan = demandPlan(skus, rnd);
  const weeks = lastWeeks(16, ref);
  const curWeek = addDays(weeks[15], 7);
  const allWeeks = [...weeks, curWeek];
  const greenPrice: Record<string, number> = { arabika: 92000, robusta: 41000, liberika: 58000 };
  const supplierOf: Record<string, string> = { arabika: 'sup-ara', robusta: 'sup-rob', liberika: 'sup-lib' };
  const lotQty: Record<string, number> = { arabika: 150, robusta: 120, liberika: 50 };

  const buyGreen = (typeId: string, date: string) => {
    const sup = db.suppliers.find((x) => x.id === supplierOf[typeId])!;
    greenPrice[typeId] = Math.round((greenPrice[typeId] * (1 + (rnd() - 0.35) * 0.04)) / 500) * 500;
    const late = rnd() < 0.2 ? 1 + Math.floor(rnd() * 2) : 0;
    const r = receiveGreen(db, { supplierId: sup.id, typeId, kg: lotQty[typeId], pricePerKg: greenPrice[typeId], date, expectedDate: addDays(date, -late) });
    const defectRate = s.sortasiDefect * (0.75 + rnd() * 0.5) * (typeId === 'liberika' ? 1.25 : 1);
    sortasi(db, { lotId: r.lotId!, defectKg: r3(Math.round(r.qty * defectRate * 10) / 10), date: addDays(date, 1) });
  };

  const sweekly = (w: number, key: string) => plan.get(key)![w];
  // share of the current week already sold (seeded sales run up to yesterday); at least 60% is stocked
  const curDays = Math.min(7, Math.max(0, Math.round((parseISO(ref).getTime() - parseISO(curWeek).getTime()) / 86400000)));
  const curShare = Math.max(0.6, curDays / 7);
  const cover = (w: number, key: string) => {
    // demand of this week (+ next for slow movers) with a buffer
    const d = sweekly(w, key) * (w === 16 ? curShare : 1);
    const extra = OVERPRODUCE[key]?.week === w ? OVERPRODUCE[key].extra : 0;
    return d * 1.2 + 1 + extra;
  };

  for (let w = 0; w < 17; w++) {
    const monday = allWeeks[w];
    if (monday > ref) break;
    // packaging restock every 4 weeks, per pouch size, for about 5 weeks of packing
    if (w % 4 === 0) {
      const late = rnd() < 0.25 ? 2 : 0;
      for (const p of s.packs) {
        const weekly = skus.filter((k) => k.packId === p.id).reduce((a, k) => a + (plan.get(k.key)![Math.min(w, 16)] ?? 0), 0);
        const pcs = Math.max(100, Math.ceil((weekly * 5 * 1.25 - pouchStock(db, p.id)) / 100) * 100);
        const price = (p.grams <= 200 ? 1500 : p.grams <= 500 ? 2000 : 2600) + w * 10;
        receivePackaging(db, { supplierId: 'sup-kms', packId: p.id, pcs, unitPrice: price, date: addDays(monday, -3), expectedDate: addDays(monday, -3 - late) });
      }
    }
    // plan with stock that stays usable for the whole week (expired batches are not sold)
    const valid = addDays(monday, 6);
    const daysElapsed = Math.round((parseISO(ref).getTime() - parseISO(monday).getTime()) / 86400000);
    // the current week's roasting is left to the user when today is its first day
    for (const t of w === 16 && daysElapsed < 1 ? [] : s.coffeeTypes) {
      // 1) packs needed this week
      const packPlan: { sku: Sku; qty: number }[] = [];
      for (const sku of skus.filter((x) => x.typeId === t.id)) {
        const onHand = stockOf(db, sku.key, undefined, valid);
        const step = sku.grams <= 200 ? 5 : sku.grams <= 500 ? 2 : 1;
        const need = cover(w, sku.key) - onHand;
        if (need > 0) packPlan.push({ sku, qty: ceilTo(need, step) });
      }
      const bulkNeed = (form: Form) => packPlan.filter((p) => p.sku.form === form).reduce((a, p) => a + (p.qty * p.sku.grams) / 1000, 0);
      const groundShort = Math.max(0, bulkNeed('ground') - stockOf(db, bulkKey('ground', t.id), undefined, valid));
      const roastForGrind = groundShort > 0 ? ceilTo(groundShort / (1 - s.grindLoss), 0.5) : 0;
      const roastShort = Math.max(0, bulkNeed('roast') + roastForGrind - stockOf(db, bulkKey('roast', t.id), undefined, valid));
      const greenForRoast = roastShort > 0 ? ceilTo(roastShort / s.roastYield, 1) : 0;
      const greenNeed = greenForRoast + bulkNeed('green');
      // 2) buy green (borongan) when sorted stock can't cover this week + next
      const prodDay = monday;
      let guard = 0;
      while (stockOf(db, bulkKey('green', t.id), (l) => !!l.sorted, monday) < greenNeed * 1.6 && guard++ < 4) {
        buyGreen(t.id, addDays(prodDay, -4 - guard));
      }
      // 3) roast, grind, pack
      if (greenForRoast > 0) roast(db, { typeId: t.id, greenKg: greenForRoast, date: prodDay });
      if (roastForGrind > 0) grind(db, { typeId: t.id, roastKg: roastForGrind, date: prodDay });
      for (const p of packPlan) {
        // rare top-up when a busy week runs out of pouches
        const short = p.qty - pouchStock(db, p.sku.packId);
        if (short > 0) receivePackaging(db, { supplierId: 'sup-kms', packId: p.sku.packId, pcs: Math.ceil(short / 100) * 100, unitPrice: 2000, date: addDays(prodDay, -1) });
        pack(db, { typeId: t.id, form: p.sku.form, packId: p.sku.packId, qty: p.qty, date: prodDay });
      }
    }

    // 4) sales of the week
    type Line = { customerId: string; day: number; skuKey: string; qty: number };
    const lines: Line[] = [];
    const maxDay = w === 16 ? Math.max(0, Math.min(6, Math.round((parseISO(ref).getTime() - parseISO(monday).getTime()) / 86400000) - 1)) : 6;
    for (const sku of skus) {
      let total = sweekly(w, sku.key);
      if (w === 16) total = Math.floor((total * (maxDay + 1)) / 7);
      if (total <= 0) continue;
      const cafes = Object.keys(CAFE_PREFS).filter((c) => CAFE_PREFS[c](sku) && CAFE_DAY[c] <= maxDay);
      let b2b = cafes.length ? Math.round(total * b2bShare(sku.grams)) : 0;
      // cafés buy regular amounts
      cafes.forEach((c, i) => {
        const q = i === cafes.length - 1 ? b2b : Math.round(b2b / (cafes.length - i));
        if (q > 0) lines.push({ customerId: c, day: CAFE_DAY[c], skuKey: sku.key, qty: q });
        b2b -= q;
      });
      let retail = total - lines.filter((l) => l.skuKey === sku.key).reduce((a, l) => a + l.qty, 0);
      while (retail > 0) {
        const q = Math.min(retail, 1 + Math.floor(rnd() * (sku.grams <= 200 ? 4 : 2)));
        lines.push({ customerId: 'c-umum', day: Math.floor(rnd() * (maxDay + 1)), skuKey: sku.key, qty: q });
        retail -= q;
      }
    }
    // group lines into transactions
    const groups = new Map<string, Line[]>();
    for (const l of lines) {
      const bucket = l.customerId === 'c-umum' ? Math.floor(rnd() * 9) : 0;
      const k = `${l.day}|${l.customerId}|${bucket}`;
      const arr = groups.get(k) ?? [];
      const ex = arr.find((x) => x.skuKey === l.skuKey);
      if (ex) ex.qty += l.qty;
      else arr.push({ ...l });
      groups.set(k, arr);
    }
    const trx = [...groups.entries()]
      .map(([k, ls]) => {
        const [day, customerId, bucket] = k.split('|');
        const hh = customerId === 'c-umum' ? 8 + ((Number(bucket) * 7 + Number(day) * 3) % 12) : 9 + (Number(day) % 3);
        const mm = Math.floor(rnd() * 60);
        return { at: `${addDays(monday, Number(day))}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, customerId, lines: ls };
      })
      .sort((a, b) => (a.at < b.at ? -1 : 1));
    for (const t of trx) {
      if (t.at.slice(0, 10) >= ref) continue;
      sell(db, { customerId: t.customerId, at: t.at, lines: t.lines.map((l) => ({ skuKey: l.skuKey, qty: l.qty })) });
    }
  }
  db.seededAt = new Date().toISOString();
  db.seedRef = ref;
  return db;
}

export function seedRefDate() {
  return toISO(new Date());
}
