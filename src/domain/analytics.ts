import { addDays, daysBetween, lastWeeks, today, weekStart } from './dates';
import { sma } from './forecast';
import { allSkus, bulkKey, parseKey, skuKey } from './inventory';
import { stockOf } from './ops';
import { computeRecommendation, safetyAndRop } from './recommend';
import type { DB, Form, Lot } from './types';

export const WEEKS_HISTORY = 16;

export function gramsOf(db: DB, packId: string) {
  return db.settings.packs.find((p) => p.id === packId)?.grams ?? 0;
}

/** kg demand per week for sale lines matching pred, for the given week starts. */
export function weeklyKg(db: DB, weeks: string[], pred: (key: string) => boolean): number[] {
  const idx = new Map(weeks.map((w, i) => [w, i]));
  const out = weeks.map(() => 0);
  for (const s of db.sales) {
    const i = idx.get(weekStart(s.at.slice(0, 10)));
    if (i == null) continue;
    for (const l of s.lines) {
      if (!pred(l.skuKey)) continue;
      const k = parseKey(l.skuKey);
      out[i] += (l.qty * gramsOf(db, k.packId!)) / 1000;
    }
  }
  return out.map((x) => Math.round(x * 1000) / 1000);
}

export type Target = { kind: 'sku'; key: string } | { kind: 'form'; form: Form; typeId: string | 'all' };

export function targetPred(t: Target) {
  if (t.kind === 'sku') return (k: string) => k === t.key;
  return (k: string) => {
    const p = parseKey(k);
    return p.form === t.form && (t.typeId === 'all' || p.typeId === t.typeId);
  };
}

export function packedKg(db: DB, typeId: string, form: Form, asOf?: string) {
  return db.settings.packs.reduce((a, p) => a + stockOf(db, skuKey(typeId, form, p.id), undefined, asOf) * (p.grams / 1000), 0);
}

/** kg of a form in stock (bulk + packed). With asOf, expired batches are left out. */
export function formStockKg(db: DB, form: Form, typeId?: string, asOf?: string) {
  const types = typeId ? [typeId] : db.settings.coffeeTypes.map((t) => t.id);
  let bulk = 0;
  let packed = 0;
  for (const t of types) {
    bulk += stockOf(db, bulkKey(form, t), undefined, asOf);
    packed += packedKg(db, t, form, asOf);
  }
  return { bulk, packed, total: bulk + packed };
}

export function nextForecast(series: number[]) {
  const f = sma(series, 4);
  return f[series.length] ?? 0;
}

export function recommendationFor(db: DB, typeId: string, ref = today()) {
  const s = db.settings;
  const weeks = lastWeeks(WEEKS_HISTORY, ref);
  const roastHist = weeklyKg(db, weeks, (k) => { const p = parseKey(k); return p.typeId === typeId && p.form === 'roast'; });
  const groundHist = weeklyKg(db, weeks, (k) => { const p = parseKey(k); return p.typeId === typeId && p.form === 'ground'; });
  const greenHist = weeklyKg(db, weeks, (k) => { const p = parseKey(k); return p.typeId === typeId && p.form === 'green'; });
  const roastEqHist = roastHist.map((r, i) => r + groundHist[i] / (1 - s.grindLoss));
  // raw green bean (before sortasi) that each week's sales took: roast-eq ÷ yield, plus green SKUs, ÷ (1 − sortasi)
  const greenRawHist = roastEqHist.map((r, i) => (r / s.roastYield + greenHist[i]) / (1 - s.sortasiDefect));
  const supplier = supplierFor(db, typeId);
  // sales of the current week so far (Monday up to ref): stock already went down by these
  const cur = [weekStart(ref)];
  const isType = (form: Form) => (k: string) => { const p = parseKey(k); return p.typeId === typeId && p.form === form; };
  const sold = (form: Form) => weeklyKg(db, cur, isType(form))[0];
  const input = {
    forecastRoastKg: nextForecast(roastHist),
    forecastGroundKg: nextForecast(groundHist),
    forecastGreenKg: nextForecast(greenHist),
    soldRoastKg: sold('roast'),
    soldGroundKg: sold('ground'),
    soldGreenKg: sold('green'),
    historyRoastEq: roastEqHist,
    roastStockKg: formStockKg(db, 'roast', typeId, ref).total,
    groundStockKg: formStockKg(db, 'ground', typeId, ref).total,
    greenSortedKg: stockOf(db, bulkKey('green', typeId), (l) => !!l.sorted, ref),
    greenUnsortedKg: stockOf(db, bulkKey('green', typeId), (l) => !l.sorted, ref),
    z: s.z,
    leadTimeWeeks: s.leadTimeWeeks,
    supplierLeadTimeDays: supplier?.leadTimeDays ?? s.leadTimeWeeks * 7,
    historyGreenRaw: greenRawHist,
    roastYield: s.roastYield,
    sortasiDefect: s.sortasiDefect,
    grindLoss: s.grindLoss,
  };
  const result = computeRecommendation(input);
  const buyBy = result.buyInDays == null ? null : addDays(ref, result.buyInDays);
  return { input, result, weeks, roastHist, groundHist, greenHist, roastEqHist, greenRawHist, supplier, buyBy };
}

/** The green-bean supplier of a coffee type (its lead time drives the purchase timing). */
export function supplierFor(db: DB, typeId: string) {
  return db.suppliers.find((x) => x.kind === 'green' && x.typeId === typeId);
}

export interface SkuStatus {
  key: string;
  typeId: string;
  form: Form;
  grams: number;
  stockPcs: number;
  stockKg: number;
  avgKg: number;
  ss: number;
  rop: number;
  below: boolean;
}

export function skuStatuses(db: DB, ref = today()): SkuStatus[] {
  const weeks = lastWeeks(8, ref);
  return allSkus(db.settings).map((sku) => {
    const hist = weeklyKg(db, weeks, (k) => k === sku.key);
    const { ss, rop } = safetyAndRop(hist, db.settings.z, db.settings.leadTimeWeeks);
    const stockPcs = stockOf(db, sku.key, undefined, ref);
    const stockKg = (stockPcs * sku.grams) / 1000;
    const avgKg = hist.reduce((a, b) => a + b, 0) / hist.length;
    return { key: sku.key, typeId: sku.typeId, form: sku.form, grams: sku.grams, stockPcs, stockKg, avgKg, ss, rop, below: avgKg > 0 && stockKg < rop };
  });
}

export function nearExpiryLots(db: DB, ref = today()): (Lot & { days: number })[] {
  const lim = db.settings.nearExpiryDays;
  return db.lots
    .filter((l) => l.qtyLeft > 1e-9)
    .map((l) => ({ ...l, days: daysBetween(ref, l.expiry) }))
    .filter((l) => l.days <= (l.form === 'green' ? Math.max(lim, 30) : lim))
    .sort((a, b) => a.days - b.days);
}

export function salesByDay(db: DB, from: string, to: string) {
  return db.sales.filter((s) => s.at.slice(0, 10) >= from && s.at.slice(0, 10) <= to);
}

export function weeklyRevenue(db: DB, weeks: string[]) {
  const idx = new Map(weeks.map((w, i) => [w, i]));
  const out = weeks.map((w) => ({ week: w, b2b: 0, retail: 0, kg: 0 }));
  for (const s of db.sales) {
    const i = idx.get(weekStart(s.at.slice(0, 10)));
    if (i == null) continue;
    out[i][s.segment] += s.total;
    for (const l of s.lines) out[i].kg += (l.qty * gramsOf(db, parseKey(l.skuKey).packId!)) / 1000;
  }
  return out;
}

export function thisWeek(ref = today()) {
  const ws = weekStart(ref);
  return { start: ws, end: addDays(ws, 6) };
}

