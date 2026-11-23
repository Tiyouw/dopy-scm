import { describe, expect, it } from 'vitest';
import { compareMethods, evaluate, lewisCategory, ses, sma, stdev, wma } from './forecast';
import { allocateFifo, afterSortasi, greenForRoast, groundFromRoast, rawGreenForRoast, roastFromGreen, bulkKey, skuKey } from './inventory';
import { computeRecommendation, safetyAndRop } from './recommend';
import { buildSeed, emptyDB, TABLE2 } from './seed';
import { pack, receiveGreen, roast, sell, sortasi, stockOf, grind, opname } from './ops';
import { lastWeeks } from './dates';
import { weeklyKg } from './analytics';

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

describe('WMA-4 and SES', () => {
  it('WMA weights newest highest (1,2,3,4)/10', () => {
    const f = wma([20, 18, 21, 19]);
    expect(f[4]).toBeCloseTo((20 * 1 + 18 * 2 + 21 * 3 + 19 * 4) / 10, 10);
  });
  it('SES: F1 = D1, F(t+1) = αD(t) + (1-α)F(t)', () => {
    const f = ses([10, 20, 30], 0.5);
    expect(f).toEqual([10, 10, 15, 22.5]);
  });
  it('compareMethods picks lowest MAPE on the same window', () => {
    const { res, best } = compareMethods(TABLE2, 0.3);
    const mapes = Object.values(res).map((r) => r.mape!);
    expect(res[best].mape).toBe(Math.min(...mapes));
    expect(res['SMA-4'].n).toBe(4);
    expect(res.SES.n).toBe(4);
  });
  it('Lewis categories', () => {
    expect(lewisCategory(15).label).toMatch(/Baik/);
    expect(lewisCategory(30).label).toMatch(/Cukup/);
    expect(lewisCategory(60).label).toMatch(/Tidak akurat/);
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
    expect(r.greenToBuyKg).toBeCloseTo(r.greenNeededKg - 10, 10);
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
    const db = emptyDB();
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
    opname(db, { lotId: lot.id, actual: 4, reason: 'Kemasan rusak', date: '2025-01-08' });
    expect(stockOf(db, key)).toBe(4);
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
