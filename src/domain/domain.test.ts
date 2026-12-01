import { describe, expect, it } from 'vitest';
import { adaptiveNote, evaluate, forecastSma4, lewisCategory, sma, stdev } from './forecast';
import { allocateFifo, afterSortasi, greenForRoast, groundFromRoast, rawGreenForRoast, roastFromGreen, bulkKey, skuKey } from './inventory';
import { computeRecommendation, safetyAndRop } from './recommend';
import { buildSeed, emptyDB, TABLE2 } from './seed';
import { activeLotsFifo, batchUsage, expiredLots, opnameWarning, pouchStock, receivePackaging, lastChangedItem, pack, receiveGreen, roast, sell, sortasi, stockOf, grind, opname } from './ops';
import { addDays } from './dates';
import { lastWeeks } from './dates';
import { recommendationFor, weeklyKg } from './analytics';

/** empty data with 1.000 pouches of every size, received on 1 Jan 2025 */
function freshDB() {
  const db = emptyDB();
  for (const p of db.settings.packs) receivePackaging(db, { supplierId: 'sup-kms', packId: p.id, pcs: 1000, unitPrice: 2000, date: '2025-01-01' });
  return db;
}

describe('SMA-4 — Tabel 2 proposal', () => {
  const f = sma(TABLE2, 4);
  it('produces F5..F9 exactly', () => {
    expect(f[4]).toBeCloseTo(19.5, 10);
    expect(f[5]).toBeCloseTo(20.0, 10);
    expect(f[6]).toBeCloseTo(20.5, 10);
    expect(f[7]).toBeCloseTo(20.0, 10);
    expect(f[8]).toBeCloseTo(20.5, 10);
    expect(f.slice(0, 4)).toEqual([null, null, null, null]);
  });
  it('gives MAPE = 6.0025% (sangat akurat)', () => {
    const ev = evaluate(TABLE2, f, 5);
    expect(ev.rows.slice(4).map((r) => r.absError)).toEqual([2.5, 0, 1.5, 1]);
    expect(ev.rows.slice(4).map((r) => r.errorPct)).toEqual([11.36, 0, 7.89, 4.76]);
    expect(ev.mape).toBeCloseTo(6.0025, 10);
    expect(ev.next).toBeCloseTo(20.5, 10);
    expect(lewisCategory(ev.mape).label).toMatch(/Sangat akurat/);
  });
});

describe('SMA-4 accuracy (MAPE only)', () => {
  it('forecastSma4 evaluates weeks 5..n like Tabel 2', () => {
    const ev = forecastSma4(TABLE2);
    expect(ev.n).toBe(4);
    expect(ev.mape).toBeCloseTo(6.0025, 10);
    expect(ev).not.toHaveProperty('mad');
  });
  it('Lewis categories', () => {
    expect(lewisCategory(15).label).toMatch(/Baik/);
    expect(lewisCategory(30).label).toMatch(/Cukup/);
    expect(lewisCategory(60).label).toMatch(/Tidak akurat/);
  });
  it('the adaptive note shows only from MAPE 10%', () => {
    expect(adaptiveNote(6.0025)).toBeNull();
    expect(adaptiveNote(9.99)).toBeNull();
    expect(adaptiveNote(10)).toBe('akurasi kurang, pertimbangkan metode adaptif (proposal §6.3)');
    expect(adaptiveNote(11.05)).toMatch(/metode adaptif/);
    expect(adaptiveNote(null)).toBeNull();
  });
  it('S1: weeks with 0 kg sold get no error % and are left out of MAPE', () => {
    const ev = forecastSma4([20, 18, 21, 19, 0, 20, 0, 21]);
    expect(ev.rows[4].errorPct).toBeNull();
    expect(ev.rows[6].errorPct).toBeNull();
    expect(ev.n).toBe(2);
    expect(ev.mape).toBeCloseTo((ev.rows[5].errorPct! + ev.rows[7].errorPct!) / 2, 10);
  });
});

describe('FIFO allocation', () => {
  const lots = [
    { id: 'b', batchNo: 'B', qtyLeft: 5, date: '2025-01-05', seq: 2 },
    { id: 'a', batchNo: 'A', qtyLeft: 3, date: '2025-01-01', seq: 1 },
    { id: 'c', batchNo: 'C', qtyLeft: 10, date: '2025-01-05', seq: 3 },
  ];
  it('takes the oldest batch first, then by sequence', () => {
    expect(allocateFifo(lots, 9)).toEqual({
      cuts: [
        { lotId: 'a', batchNo: 'A', qty: 3 },
        { lotId: 'b', batchNo: 'B', qty: 5 },
        { lotId: 'c', batchNo: 'C', qty: 1 },
      ],
      shortfall: 0,
    });
  });
  it('reports shortfall', () => {
    expect(allocateFifo(lots, 20).shortfall).toBe(2);
  });
});

describe('yield conversion', () => {
  it('sortasi, roast, grind', () => {
    expect(afterSortasi(100, 0.04)).toBeCloseTo(96, 10);
    expect(roastFromGreen(10, 0.82)).toBeCloseTo(8.2, 10);
    expect(greenForRoast(8.2, 0.82)).toBeCloseTo(10, 10);
    expect(groundFromRoast(10, 0.01)).toBeCloseTo(9.9, 10);
    expect(rawGreenForRoast(20.5, 0.82, 0.04)).toBeCloseTo(26.0416667, 6);
  });
});

describe('recommendation math', () => {
  it('follows forecast + SS − stock, ÷ yield ÷ (1 − sortasi), minus green stock', () => {
    const r = computeRecommendation({
      forecastRoastKg: 20.5, forecastGroundKg: 0, forecastGreenKg: 0, historyRoastEq: TABLE2,
      roastStockKg: 5, groundStockKg: 0, greenSortedKg: 0, greenUnsortedKg: 10,
      z: 1.65, leadTimeWeeks: 1, roastYield: 0.82, sortasiDefect: 0.04, grindLoss: 0.01,
    });
    const sigma = stdev(TABLE2);
    expect(r.safetyStock).toBeCloseTo(1.65 * sigma, 10);
    expect(r.reorderPoint).toBeCloseTo(20 + 1.65 * sigma, 10);
    expect(r.roastKg).toBeCloseTo(20.5 + 1.65 * sigma - 5, 10);
    expect(r.greenNeededKg).toBeCloseTo(r.roastKg / 0.82 / 0.96, 10);
    // S5: green bean also keeps its own safety stock (here over the default 1-week lead time)
    const greenSigma = stdev(TABLE2.map((x) => x / 0.82 / 0.96));
    expect(r.greenSafetyStock).toBeCloseTo(1.65 * greenSigma, 10);
    expect(r.greenToBuyKg).toBeCloseTo(r.greenNeededKg - 10 + r.greenSafetyStock, 10);
    expect(r.buyInDays).toBe(0);
  });
  it('never recommends negative amounts', () => {
    const r = computeRecommendation({
      forecastRoastKg: 1, forecastGroundKg: 0, forecastGreenKg: 0, historyRoastEq: [1, 1, 1, 1],
      roastStockKg: 50, groundStockKg: 0, greenSortedKg: 100, greenUnsortedKg: 0,
      z: 1.65, leadTimeWeeks: 2, roastYield: 0.82, sortasiDefect: 0.04, grindLoss: 0.01,
    });
    expect(r.roastKg).toBe(0);
    expect(r.greenToBuyKg).toBe(0);
  });
  it('safety stock scales with √lead time', () => {
    const a = safetyAndRop([10, 12, 8, 10], 1.65, 1);
    const b = safetyAndRop([10, 12, 8, 10], 1.65, 4);
    expect(b.ss).toBeCloseTo(a.ss * 2, 10);
  });
});

describe('operations end to end', () => {
  it('receive → sortasi → roast → grind → pack → sell FIFO → opname', () => {
    const db = freshDB();
    const r1 = receiveGreen(db, { supplierId: 'sup-ara', typeId: 'arabika', kg: 50, pricePerKg: 90000, date: '2025-01-01' });
    const r2 = receiveGreen(db, { supplierId: 'sup-ara', typeId: 'arabika', kg: 50, pricePerKg: 91000, date: '2025-01-03' });
    sortasi(db, { lotId: r1.lotId!, defectKg: 2, date: '2025-01-04' });
    sortasi(db, { lotId: r2.lotId!, defectKg: 2, date: '2025-01-04' });
    const p = roast(db, { typeId: 'arabika', greenKg: 60, date: '2025-01-05' });
    expect(p.cuts.map((c) => c.qty)).toEqual([48, 12]); // oldest lot first
    expect(p.outputQty).toBeCloseTo(49.2, 6);
    grind(db, { typeId: 'arabika', roastKg: 10, date: '2025-01-05' });
    expect(stockOf(db, bulkKey('ground', 'arabika'))).toBeCloseTo(9.9, 6);
    pack(db, { typeId: 'arabika', form: 'roast', packId: 'p200', qty: 10, date: '2025-01-05' });
    pack(db, { typeId: 'arabika', form: 'roast', packId: 'p200', qty: 10, date: '2025-01-06' });
    const key = skuKey('arabika', 'roast', 'p200');
    const sale = sell(db, { customerId: 'c-umum', at: '2025-01-07T10:00', lines: [{ skuKey: key, qty: 15 }] });
    expect(sale.lines[0].cuts.map((c) => c.qty)).toEqual([10, 5]);
    expect(stockOf(db, key)).toBe(5);
    expect(() => sell(db, { customerId: 'c-umum', at: '2025-01-07T11:00', lines: [{ skuKey: key, qty: 6 }] })).toThrow();
    const lot = db.lots.find((l) => l.kind === 'pack' && l.qtyLeft === 5)!;
    opname(db, { lotId: lot.id, actual: 4, reason: 'Kemasan rusak', date: '2025-01-08', confirmed: true }); // −20%
    expect(stockOf(db, key)).toBe(4);
  });
});

describe('kasir sale updates batches FIFO (Dewi #1)', () => {
  it('a sale lowers the oldest batch first and shows up in its usage log', () => {
    const db = buildSeed('2025-11-26');
    const key = skuKey('robusta', 'roast', 'p500');
    const lots = db.lots.filter((l) => l.kind === 'pack' && l.typeId === 'robusta' && l.form === 'roast' && l.packId === 'p500' && l.qtyLeft > 0)
      .sort((a, b) => (a.date === b.date ? a.seq - b.seq : a.date < b.date ? -1 : 1));
    expect(lots.length).toBeGreaterThan(0);
    const oldest = lots[0];
    const before = oldest.qtyLeft;
    const stockBefore = stockOf(db, key);
    const sale = sell(db, { customerId: 'c-umum', at: '2025-11-26T10:00', lines: [{ skuKey: key, qty: 1 }] });
    expect(sale.lines[0].cuts[0].lotId).toBe(oldest.id);
    expect(db.lots.find((l) => l.id === oldest.id)!.qtyLeft).toBe(before - 1);
    expect(stockOf(db, key)).toBe(stockBefore - 1);
    const u = batchUsage(db, oldest.id);
    expect(u.left).toBe(before - 1);
    expect(u.used).toBe(u.qtyIn - u.left);
    expect(u.log[0]).toMatchObject({ type: 'sale', qty: -1, ref: sale.id });
    expect(lastChangedItem(db)).toBe(key);
  });
});

describe('seed data', () => {
  const ref = '2025-11-26';
  const db = buildSeed(ref);
  it('roast Arabika 200 g weekly sales equal Tabel 2 for the last 8 weeks', () => {
    const weeks = lastWeeks(8, ref);
    const kg = weeklyKg(db, weeks, (k) => k === skuKey('arabika', 'roast', 'p200'));
    expect(kg).toEqual(TABLE2);
  });
  it('stock reconciles with movements for every lot', () => {
    for (const l of db.lots) {
      const sum = db.movements.filter((m) => m.lotId === l.id).reduce((a, m) => a + m.qty, 0);
      const expected = l.kind === 'bulk' && l.form === 'green' ? l.qtyLeft : l.qtyLeft;
      expect(Math.abs(sum - expected)).toBeLessThan(1e-6);
      expect(l.qtyLeft).toBeGreaterThanOrEqual(0);
    }
  });
  it('has 16 weeks of sales and regular café buyers', () => {
    const weeks = lastWeeks(16, ref);
    const all = weeklyKg(db, weeks, () => true);
    expect(all.every((x) => x > 50)).toBe(true);
    expect(db.sales.filter((s) => s.segment === 'b2b').length).toBeGreaterThan(60);
  });
});

describe('K1 stale sample data', () => {
  it('data generated this week is fresh, earlier weeks or another version are stale', async () => {
    const { staleReason, seedDateOf } = await import('./freshness');
    const db = buildSeed('2026-11-25'); // Wednesday
    expect(seedDateOf(db)).toBe('2026-11-25');
    expect(staleReason(db, '2026-11-25')).toBeNull();
    expect(staleReason(db, '2026-11-29')).toBeNull(); // Sunday, same week
    expect(staleReason(db, '2026-11-30')).toBe('old-week'); // next Monday
    expect(staleReason(db, '2026-12-16')).toBe('old-week');
    expect(staleReason({ ...db, version: 1 }, '2026-11-25')).toBe('version');
    expect(staleReason(null)).toBe('empty');
  });
  it('old data without seedRef falls back to the local date of seededAt', async () => {
    const { seedDateOf } = await import('./freshness');
    const d = new Date(2026, 10, 23, 12, 0);
    expect(seedDateOf({ seededAt: d.toISOString() })).toBe('2026-11-23');
  });
  it('a rebuilt seed for any day keeps Tabel 2 in the last 8 complete weeks', () => {
    for (const ref of ['2026-11-30', '2026-12-01', '2026-12-04', '2026-12-06', '2027-01-13']) {
      const db = buildSeed(ref);
      const kg = weeklyKg(db, lastWeeks(8, ref), (k) => k === skuKey('arabika', 'roast', 'p200'));
      expect(kg).toEqual(TABLE2);
    }
  });
});

describe('T1 current week is not counted twice', () => {
  const base = {
    forecastRoastKg: 20.5, forecastGroundKg: 9.9, forecastGreenKg: 4.8, historyRoastEq: TABLE2,
    roastStockKg: 5, groundStockKg: 0, greenSortedKg: 0, greenUnsortedKg: 10,
    z: 1.65, leadTimeWeeks: 1, roastYield: 0.82, sortasiDefect: 0.04, grindLoss: 0.01,
  };
  it('only the rest of the week is still needed: D = max(0, F − sold this week)', () => {
    const r = computeRecommendation({ ...base, soldRoastKg: 15, soldGroundKg: 4.95, soldGreenKg: 4.8 });
    expect(r.forecastRoastEq).toBeCloseTo(20.5 + 10, 10);
    expect(r.soldRoastEq).toBeCloseTo(15 + 5, 10);
    expect(r.demandRoastEq).toBeCloseTo(5.5 + 4.95 / 0.99, 10);
    expect(r.greenDirectKg).toBe(0);
  });
  it('selling more than the forecast never makes demand negative', () => {
    const r = computeRecommendation({ ...base, soldRoastKg: 40, soldGroundKg: 20, soldGreenKg: 9 });
    expect(r.demandRoastEq).toBe(0);
    expect(r.greenDirectKg).toBe(0);
  });
  it('on a Saturday the recommendation subtracts Monday–Friday sales', () => {
    const ref = '2026-12-05';
    const db = buildSeed(ref);
    const { input, result } = recommendationFor(db, 'arabika', ref);
    expect(input.soldRoastKg).toBeGreaterThan(10);
    expect(result.demandRoastEq).toBeCloseTo(
      Math.max(0, input.forecastRoastKg - input.soldRoastKg!) + Math.max(0, input.forecastGroundKg - input.soldGroundKg!) / (1 - db.settings.grindLoss), 10);
    const doubled = computeRecommendation({ ...input, soldRoastKg: 0, soldGroundKg: 0, soldGreenKg: 0 });
    expect(doubled.roastKg - result.roastKg).toBeGreaterThan(10);
  });
});

/** green → sortasi → roast on the given dates (Arabika), returns the roast lot */
function roastedOn(db: ReturnType<typeof freshDB>, recv: string, roastDate: string, kg = 50) {
  const r = receiveGreen(db, { supplierId: 'sup-ara', typeId: 'arabika', kg, pricePerKg: 90000, date: recv });
  sortasi(db, { lotId: r.lotId!, defectKg: 0, date: recv });
  const p = roast(db, { typeId: 'arabika', greenKg: kg, date: roastDate });
  return db.lots.find((l) => l.id === p.outLotId)!;
}

describe('T2 expiry of ground and packed coffee follows its ingredients', () => {
  it('packing weeks after roasting keeps the roast batch expiry (not pack date + shelf life)', () => {
    const db = freshDB();
    const rb = roastedOn(db, '2026-01-01', '2026-01-02'); // roast shelf 8 weeks → 2026-02-27
    expect(rb.expiry).toBe('2026-02-27');
    const p = pack(db, { typeId: 'arabika', form: 'roast', packId: 'p200', qty: 10, date: '2026-01-30' });
    const pr = db.lots.find((l) => l.id === p.outLotId)!;
    expect(pr.expiry).toBe('2026-02-27'); // was 2026-03-27 before the fix
  });
  it('grinding: min(roast batch expiry, grind date + ground shelf life)', () => {
    const db = freshDB();
    roastedOn(db, '2026-01-01', '2026-01-02'); // expires 2026-02-27
    const early = grind(db, { typeId: 'arabika', roastKg: 5, date: '2026-01-05' });
    expect(db.lots.find((l) => l.id === early.outLotId)!.expiry).toBe(addDays('2026-01-05', 28)); // own shelf life is shorter
    const late = grind(db, { typeId: 'arabika', roastKg: 5, date: '2026-02-10' });
    const bk = db.lots.find((l) => l.id === late.outLotId)!;
    expect(bk.expiry).toBe('2026-02-27'); // roast batch expires first
    const pb = pack(db, { typeId: 'arabika', form: 'ground', packId: 'p200', qty: 5, date: '2026-02-12' });
    expect(db.lots.find((l) => l.id === pb.outLotId)!.expiry <= bk.expiry).toBe(true);
  });
  it('in the seed no batch expires after the batches it was made from', () => {
    const db = buildSeed('2026-12-02');
    for (const p of db.productions.filter((x) => x.step === 'grind' || x.step === 'pack')) {
      const out = db.lots.find((l) => l.id === p.outLotId)!;
      for (const c of p.cuts) expect(out.expiry <= db.lots.find((l) => l.id === c.lotId)!.expiry).toBe(true);
    }
  });
});

describe('T3 FIFO skips expired batches', () => {
  function twoBatches() {
    const db = freshDB();
    const rb = roastedOn(db, '2026-01-01', '2026-01-02'); // RB expires 2026-02-27
    pack(db, { typeId: 'arabika', form: 'roast', packId: 'p200', qty: 10, date: '2026-01-03' }); // old, expires 2026-02-27
    opname(db, { lotId: rb.id, actual: 0, reason: 'habis', date: '2026-01-04', confirmed: true }); // rest of the old roast is gone
    roastedOn(db, '2026-02-20', '2026-02-21');
    pack(db, { typeId: 'arabika', form: 'roast', packId: 'p200', qty: 10, date: '2026-02-22' }); // fresh
    return db;
  }
  const key = skuKey('arabika', 'roast', 'p200');
  it('a sale after the expiry date cuts the fresh batch, not the expired one', () => {
    const db = twoBatches();
    const [old, fresh] = activeLotsFifo(db, key);
    expect(old.expiry).toBe('2026-02-27');
    const onExpiryDay = sell(db, { customerId: 'c-umum', at: '2026-02-27T10:00', lines: [{ skuKey: key, qty: 1 }] });
    expect(onExpiryDay.lines[0].cuts[0].lotId).toBe(old.id); // the expiry day itself is still sellable
    const after = sell(db, { customerId: 'c-umum', at: '2026-02-28T10:00', lines: [{ skuKey: key, qty: 2 }] });
    expect(after.lines[0].cuts).toEqual([{ lotId: fresh.id, batchNo: fresh.batchNo, qty: 2 }]);
  });
  it('expired stock is not sellable stock and is listed as "perlu dibuang"', () => {
    const db = twoBatches();
    expect(stockOf(db, key)).toBe(20);
    expect(stockOf(db, key, undefined, '2026-02-28')).toBe(10);
    expect(expiredLots(db, '2026-02-28', key).map((l) => l.qtyLeft)).toEqual([10]);
    expect(() => sell(db, { customerId: 'c-umum', at: '2026-02-28T10:00', lines: [{ skuKey: key, qty: 11 }] })).toThrow(/tersedia 10/);
  });
  it('production does not use expired bulk either', () => {
    const db = freshDB();
    roastedOn(db, '2026-01-01', '2026-01-02', 10); // 8,2 kg roast, expires 2026-02-27
    expect(() => pack(db, { typeId: 'arabika', form: 'roast', packId: 'p200', qty: 5, date: '2026-03-01' })).toThrow(/Stok tidak cukup/);
  });
  it('the recommendation ignores expired stock', () => {
    const db = buildSeed('2026-12-02');
    const before = recommendationFor(db, 'arabika', '2026-12-02');
    // make every packed roast Arabika batch expired
    for (const l of db.lots) if (l.typeId === 'arabika' && l.form === 'roast' && l.kind === 'pack') l.expiry = '2026-11-01';
    const after = recommendationFor(db, 'arabika', '2026-12-02');
    expect(after.input.roastStockKg).toBeLessThan(before.input.roastStockKg);
  });
});

describe('S5 separate lead times, green-bean SS/ROP and the buy-by date', () => {
  const base = {
    forecastRoastKg: 20, forecastGroundKg: 0, forecastGreenKg: 0, historyRoastEq: [20, 18, 22, 20],
    historyGreenRaw: [28, 21, 35, 28], roastStockKg: 30, groundStockKg: 0, greenSortedKg: 0, greenUnsortedKg: 200,
    z: 1.65, leadTimeWeeks: 1, roastYield: 0.82, sortasiDefect: 0.04, grindLoss: 0.01,
  };
  it('roast SS uses the roasting lead time, green SS uses the supplier lead time', () => {
    const r3d = computeRecommendation({ ...base, supplierLeadTimeDays: 3 });
    const r7d = computeRecommendation({ ...base, supplierLeadTimeDays: 7 });
    expect(r3d.safetyStock).toBeCloseTo(r7d.safetyStock, 10); // roasting lead time unchanged
    expect(r3d.greenSafetyStock).toBeCloseTo(1.65 * stdev(base.historyGreenRaw) * Math.sqrt(3 / 7), 10);
    expect(r7d.greenReorderPoint).toBeCloseTo(28 + r7d.greenSafetyStock, 10);
  });
  it('enough green: no purchase now, buy when the stock left reaches ROP', () => {
    const r = computeRecommendation({ ...base, supplierLeadTimeDays: 7 });
    expect(r.greenToBuyKg).toBe(0);
    const daily = 28 / 7;
    expect(r.buyInDays).toBe(Math.floor((r.greenAfterUseKg - r.greenReorderPoint) / daily));
    expect(r.buyInDays).toBeGreaterThan(0);
    // a longer supplier lead time means ordering earlier
    expect(computeRecommendation({ ...base, supplierLeadTimeDays: 21 }).buyInDays!).toBeLessThan(r.buyInDays!);
  });
  it('not enough green: buy today, enough to keep the green safety stock', () => {
    const r = computeRecommendation({ ...base, roastStockKg: 0, greenUnsortedKg: 5, supplierLeadTimeDays: 5 });
    expect(r.buyInDays).toBe(0);
    expect(r.greenToBuyKg).toBeCloseTo(r.greenNeededKg + r.greenSafetyStock - 5, 10);
  });
  it('recommendationFor takes the lead time from the supplier of that coffee type', () => {
    const ref = '2026-12-02';
    const db = buildSeed(ref);
    const ara = recommendationFor(db, 'arabika', ref);
    expect(ara.input.supplierLeadTimeDays).toBe(5);
    expect(recommendationFor(db, 'robusta', ref).input.supplierLeadTimeDays).toBe(3);
    expect(recommendationFor(db, 'liberika', ref).input.supplierLeadTimeDays).toBe(7);
    expect(ara.buyBy! >= ref).toBe(true);
    expect(ara.buyBy).toBe(addDays(ref, ara.result.buyInDays!));
  });
});

describe('S2/S3 settings validation', async () => {
  const { checkSetting } = await import('./settings');
  it('refuses the values that broke the math', () => {
    expect(checkSetting('sortasiPct', '100')).toMatchObject({ ok: false });
    expect(checkSetting('sortasiPct', '50')).toMatchObject({ ok: false });
    expect(checkSetting('sortasiPct', '49,9')).toEqual({ ok: true, value: 49.9 });
    expect(checkSetting('grindLossPct', '100')).toMatchObject({ ok: false });
    expect(checkSetting('roastYieldPct', '40')).toMatchObject({ ok: false });
    expect(checkSetting('roastYieldPct', '82')).toEqual({ ok: true, value: 82 });
    expect(checkSetting('leadTimeWeeks', '0')).toMatchObject({ ok: false });
    expect(checkSetting('nearExpiryDays', '3.5')).toMatchObject({ ok: false });
  });
  it('z: empty is not 0, and must be 0,5–3', () => {
    expect(checkSetting('z', '')).toMatchObject({ ok: false });
    expect(checkSetting('z', '0')).toMatchObject({ ok: false });
    expect(checkSetting('z', '0.4')).toMatchObject({ ok: false });
    expect(checkSetting('z', '3.1')).toMatchObject({ ok: false });
    expect(checkSetting('z', '1,65')).toEqual({ ok: true, value: 1.65 });
    expect(checkSetting('z', 'abc')).toMatchObject({ ok: false });
  });
});

describe('S6 opname asks for confirmation on suspicious counts', () => {
  const lot = { qtyIn: 100, qtyLeft: 80, unit: 'pcs' as const };
  it('flags more than the batch ever held, or more than 10% off', () => {
    expect(opnameWarning(lot, 9999)).toMatch(/lebih besar dari jumlah awal/);
    expect(opnameWarning(lot, 70)).toMatch(/lebih dari 10%/);
    expect(opnameWarning(lot, 89)).toMatch(/lebih dari 10%/);
    expect(opnameWarning(lot, 73)).toBeNull(); // −8,75%
    expect(opnameWarning(lot, 80)).toBeNull();
    expect(opnameWarning({ qtyIn: 10, qtyLeft: 0, unit: 'pcs' }, 2)).toMatch(/10%/);
  });
  it('refuses without confirmation and changes nothing; accepts once confirmed', () => {
    const db = freshDB();
    const r = receiveGreen(db, { supplierId: 'sup-ara', typeId: 'arabika', kg: 100, pricePerKg: 90000, date: '2026-01-01' });
    expect(() => opname(db, { lotId: r.lotId!, actual: 9999, reason: 'hitung', date: '2026-01-02' })).toThrow(/konfirmasi/);
    expect(db.lots[0].qtyLeft).toBe(100);
    expect(db.adjustments).toHaveLength(0);
    opname(db, { lotId: r.lotId!, actual: 97, reason: 'hitung', date: '2026-01-02' }); // −3%, no question
    opname(db, { lotId: r.lotId!, actual: 50, reason: 'hitung', date: '2026-01-03', confirmed: true });
    expect(db.lots[0].qtyLeft).toBe(50);
  });
});

describe('S7 packaging stock', () => {
  it('receiving adds pouches per size, packing uses them, and packing stops when they run out', () => {
    const db = emptyDB();
    const r = receiveGreen(db, { supplierId: 'sup-ara', typeId: 'arabika', kg: 50, pricePerKg: 90000, date: '2026-01-01' });
    sortasi(db, { lotId: r.lotId!, defectKg: 0, date: '2026-01-01' });
    roast(db, { typeId: 'arabika', greenKg: 50, date: '2026-01-02' });
    expect(() => pack(db, { typeId: 'arabika', form: 'roast', packId: 'p200', qty: 5, date: '2026-01-03' })).toThrow(/Stok kemasan 200 g tidak cukup: tersedia 0 pcs/);
    const rc = receivePackaging(db, { supplierId: 'sup-kms', packId: 'p200', pcs: 30, unitPrice: 1500, date: '2026-01-02' });
    expect(rc.batchNo).toMatch(/^KM-200-260102-\d{3}$/);
    expect(pouchStock(db, 'p200')).toBe(30);
    expect(pouchStock(db, 'p500')).toBe(0);
    pack(db, { typeId: 'arabika', form: 'roast', packId: 'p200', qty: 25, date: '2026-01-03' });
    expect(pouchStock(db, 'p200')).toBe(5);
    expect(() => pack(db, { typeId: 'arabika', form: 'roast', packId: 'p200', qty: 6, date: '2026-01-03' })).toThrow(/tersedia 5 pcs/);
  });
  it('refuses a green-bean supplier or a broken quantity', () => {
    const db = emptyDB();
    expect(() => receivePackaging(db, { supplierId: 'sup-ara', packId: 'p200', pcs: 10, unitPrice: 1, date: '2026-01-01' })).toThrow(/pemasok kemasan/);
    expect(() => receivePackaging(db, { supplierId: 'sup-kms', packId: 'p200', pcs: 2.5, unitPrice: 1, date: '2026-01-01' })).toThrow(/bilangan bulat/);
  });
  it('in the seed every size has pouches left and received − used reconciles', () => {
    const db = buildSeed('2026-12-02');
    for (const p of db.settings.packs) {
      const inn = db.receipts.filter((r) => r.kind === 'packaging' && r.packId === p.id).reduce((a, r) => a + r.qty, 0);
      const used = db.productions.filter((x) => x.step === 'pack' && x.packId === p.id).reduce((a, x) => a + x.outputQty, 0);
      expect(pouchStock(db, p.id)).toBe(inn - used);
      expect(pouchStock(db, p.id)).toBeGreaterThan(0);
    }
  });
});

describe('R1 saves refuse to overwrite a newer copy', () => {
  it('compare-and-set on the revision', async () => {
    const { MemoryRepository } = await import('../data/repository');
    const repo = new MemoryRepository();
    const a = emptyDB();
    expect(await repo.save({ ...a, rev: 0 })).toBe('ok'); // first save, no check
    expect(await repo.save({ ...a, rev: 1 }, 0)).toBe('ok'); // tab A: 0 → 1
    expect(await repo.save({ ...a, rev: 1, seq: { x: 1 } }, 0)).toBe('conflict'); // tab B still thinks 0
    expect((await repo.load())!.seq).toEqual({}); // tab A's copy kept
    expect(await repo.save({ ...a, rev: 2 }, 1)).toBe('ok');
    expect(await repo.save({ ...a, rev: 0 })).toBe('ok'); // reset writes without a check
  });
});

describe('R4 role validation', () => {
  it('only the three demo roles count as logged in', async () => {
    const { parseRole } = await import('../data/role');
    expect(parseRole('owner')).toBe('owner');
    expect(parseRole('kasir')).toBe('kasir');
    expect(parseRole('admin')).toBeNull();
    expect(parseRole(null)).toBeNull();
    expect(parseRole('')).toBeNull();
  });
});
