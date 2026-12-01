/** Domain operations. Each mutates the given DB in place (callers clone first). */
import { addDays, addMonths, yymmdd } from './dates';
import { allocateFifo, bulkKey, fifoOrder, groundFromRoast, lotKey, r3, roastFromGreen, shelfDays, skuKey, skuPrice } from './inventory';
import type { Cut, DB, Form, Lot, Movement, MovementType, Production, Receipt, Sale } from './types';

export class OpError extends Error {}

export function nextSeq(db: DB, name: string): number {
  db.seq[name] = (db.seq[name] ?? 0) + 1;
  return db.seq[name];
}
const nid = (db: DB, p: string) => `${p}${nextSeq(db, p)}`;

function typeCode(db: DB, typeId: string) {
  return db.settings.coffeeTypes.find((t) => t.id === typeId)?.code ?? typeId.slice(0, 3).toUpperCase();
}

function move(db: DB, date: string, lot: Lot, qty: number, type: MovementType, ref: string, note?: string) {
  const m: Movement = { id: nid(db, 'm'), date, itemKey: lotKey(lot), lotId: lot.id, batchNo: lot.batchNo, qty: r3(qty), unit: lot.unit, type, ref, note };
  db.movements.push(m);
}

function newLot(db: DB, l: Omit<Lot, 'id' | 'seq'>): Lot {
  const lot: Lot = { ...l, id: nid(db, 'L'), seq: nextSeq(db, 'lotseq') };
  db.lots.push(lot);
  return lot;
}

export function lotsOf(db: DB, key: string, filter?: (l: Lot) => boolean) {
  return db.lots.filter((l) => l.qtyLeft > 1e-9 && lotKey(l) === key && (!filter || filter(l)));
}

/** A batch is expired on `asOf` once its expiry date has passed (the expiry day itself is still fine). */
export const isExpired = (l: Pick<Lot, 'expiry'>, asOf: string) => l.expiry < asOf;

/** Can be used (sold, processed) on `asOf`: already made or received, and not expired. */
export const usableOn = (l: Pick<Lot, 'date' | 'expiry'>, asOf: string) => l.date <= asOf && !isExpired(l, asOf);

/**
 * Stock of an item. With `asOf`, only batches usable on that date count: expired batches
 * must be thrown away, so they are not stock for selling, production or the recommendation.
 */
export function stockOf(db: DB, key: string, filter?: (l: Lot) => boolean, asOf?: string) {
  return r3(lotsOf(db, key, (l) => (!asOf || usableOn(l, asOf)) && (!filter || filter(l))).reduce((a, l) => a + l.qtyLeft, 0));
}

/** Batches with stock left whose expiry has passed on `asOf`: "kedaluwarsa, perlu dibuang". */
export function expiredLots(db: DB, asOf: string, key?: string) {
  return db.lots.filter((l) => l.qtyLeft > 1e-9 && isExpired(l, asOf) && (!key || lotKey(l) === key));
}

function consume(db: DB, key: string, qty: number, date: string, type: MovementType, ref: string, filter?: (l: Lot) => boolean): Cut[] {
  // FIFO over usable batches only: expired batches are skipped, never sold or processed
  const lots = lotsOf(db, key, (l) => usableOn(l, date) && (!filter || filter(l)));
  const { cuts, shortfall } = allocateFifo(lots, qty);
  if (shortfall > 0) throw new OpError(`Stok tidak cukup: kurang ${shortfall.toLocaleString('id-ID')}`);
  for (const c of cuts) {
    const lot = db.lots.find((l) => l.id === c.lotId)!;
    lot.qtyLeft = r3(lot.qtyLeft - c.qty);
    move(db, date, lot, -c.qty, type, ref);
  }
  return cuts;
}

/* ---------------- Penerimaan ---------------- */

export interface ReceiveInput {
  supplierId: string;
  typeId: string;
  kg: number;
  pricePerKg: number;
  date: string;
  expectedDate?: string;
  batchNo?: string;
}

export function suggestBatchNo(db: DB, prefix: string, typeId: string, date: string) {
  return `${prefix}-${typeCode(db, typeId)}-${yymmdd(date)}-${String((db.seq[`b-${prefix}`] ?? 0) + 1).padStart(3, '0')}`;
}

function batchNo(db: DB, prefix: string, typeId: string, date: string, extra = '') {
  const n = nextSeq(db, `b-${prefix}`);
  return `${prefix}-${typeCode(db, typeId)}${extra}-${yymmdd(date)}-${String(n).padStart(3, '0')}`;
}

export function receiveGreen(db: DB, inp: ReceiveInput): Receipt {
  if (!(inp.kg > 0)) throw new OpError('Berat harus lebih dari 0 kg');
  if (!(inp.pricePerKg > 0)) throw new OpError('Harga per kg harus diisi');
  const bn = inp.batchNo?.trim() || batchNo(db, 'GB', inp.typeId, inp.date);
  if (inp.batchNo?.trim()) nextSeq(db, 'b-GB');
  if (db.lots.some((l) => l.batchNo === bn)) throw new OpError(`No. batch ${bn} sudah dipakai`);
  const lot = newLot(db, {
    batchNo: bn, kind: 'bulk', form: 'green', typeId: inp.typeId, unit: 'kg', qtyIn: inp.kg, qtyLeft: inp.kg,
    date: inp.date, expiry: addMonths(inp.date, db.settings.shelfLife.greenMonths), sorted: false, supplierId: inp.supplierId,
  });
  const r: Receipt = {
    id: nid(db, 'R'), kind: 'green', supplierId: inp.supplierId, typeId: inp.typeId, qty: inp.kg, unit: 'kg', unitPrice: inp.pricePerKg,
    date: inp.date, expectedDate: inp.expectedDate || inp.date, batchNo: bn, lotId: lot.id,
  };
  db.receipts.push(r);
  move(db, inp.date, lot, inp.kg, 'receive', r.id);
  return r;
}

export interface PackagingInput {
  supplierId: string;
  packId: string;
  pcs: number;
  unitPrice: number;
  date: string;
  expectedDate?: string;
}

/** Pouches received from the packaging supplier, per pouch size. They go straight to the packing step. */
export function receivePackaging(db: DB, inp: PackagingInput): Receipt {
  const sup = db.suppliers.find((s) => s.id === inp.supplierId);
  if (!sup || sup.kind !== 'packaging') throw new OpError('Pilih pemasok kemasan');
  const pk = db.settings.packs.find((p) => p.id === inp.packId);
  if (!pk) throw new OpError('Ukuran kemasan tidak ditemukan');
  if (!(inp.pcs > 0) || !Number.isInteger(inp.pcs)) throw new OpError('Jumlah kemasan harus bilangan bulat > 0');
  if (!(inp.unitPrice >= 0)) throw new OpError('Harga per pcs tidak valid');
  const r: Receipt = {
    id: nid(db, 'R'), kind: 'packaging', supplierId: inp.supplierId, item: `Standing pouch ${pk.grams >= 1000 ? pk.grams / 1000 + ' kg' : pk.grams + ' g'}`, packId: inp.packId,
    qty: inp.pcs, unit: 'pcs', unitPrice: inp.unitPrice, date: inp.date, expectedDate: inp.expectedDate || inp.date,
    batchNo: `KM-${pk.grams >= 1000 ? pk.grams / 1000 + 'K' : pk.grams}-${yymmdd(inp.date)}-${String(nextSeq(db, 'b-KM')).padStart(3, '0')}`,
  };
  db.receipts.push(r);
  return r;
}

/** Empty pouches in stock for a size: received − used by packing. */
export function pouchStock(db: DB, packId: string): number {
  const inn = db.receipts.filter((r) => r.kind === 'packaging' && r.packId === packId).reduce((a, r) => a + r.qty, 0);
  const used = db.productions.filter((p) => p.step === 'pack' && p.packId === packId).reduce((a, p) => a + p.outputQty, 0);
  return inn - used;
}

/* ---------------- Produksi ---------------- */

/**
 * Expiry of a batch made from other batches: never later than its oldest ingredient,
 * and never later than its own shelf life (grinding or packing does not make coffee fresher).
 */
export function derivedExpiry(db: DB, cuts: Cut[], ownExpiry?: string): string {
  const dates = cuts.map((c) => db.lots.find((l) => l.id === c.lotId)!.expiry);
  if (ownExpiry) dates.push(ownExpiry);
  return dates.sort()[0];
}

export function sortasi(db: DB, inp: { lotId: string; defectKg: number; date: string }): Production {
  const lot = db.lots.find((l) => l.id === inp.lotId);
  if (!lot || lot.form !== 'green' || lot.kind !== 'bulk') throw new OpError('Batch green bean tidak ditemukan');
  if (lot.sorted) throw new OpError('Batch ini sudah disortasi');
  if (inp.defectKg < 0 || inp.defectKg > lot.qtyLeft) throw new OpError('Berat cacat tidak valid');
  const before = lot.qtyLeft;
  lot.qtyLeft = r3(lot.qtyLeft - inp.defectKg);
  lot.sorted = true;
  const p: Production = {
    id: nid(db, 'P'), step: 'sortasi', date: inp.date, typeId: lot.typeId, form: 'green', inputKg: before, outputQty: lot.qtyLeft,
    outputUnit: 'kg', defectKg: inp.defectKg, outLotId: lot.id, outBatchNo: lot.batchNo, cuts: [{ lotId: lot.id, batchNo: lot.batchNo, qty: inp.defectKg }],
  };
  db.productions.push(p);
  if (inp.defectKg > 0) move(db, inp.date, lot, -inp.defectKg, 'sortasi', p.id, 'Biji cacat');
  const rc = db.receipts.find((r) => r.lotId === lot.id);
  if (rc) rc.defectKg = (rc.defectKg ?? 0) + inp.defectKg;
  return p;
}

export function roast(db: DB, inp: { typeId: string; greenKg: number; date: string }): Production {
  if (!(inp.greenKg > 0)) throw new OpError('Berat green bean harus lebih dari 0');
  const ref = nid(db, 'P');
  const cuts = consume(db, bulkKey('green', inp.typeId), inp.greenKg, inp.date, 'roast_in', ref, (l) => !!l.sorted);
  const out = r3(roastFromGreen(inp.greenKg, db.settings.roastYield));
  const lot = newLot(db, {
    batchNo: batchNo(db, 'RB', inp.typeId, inp.date), kind: 'bulk', form: 'roast', typeId: inp.typeId, unit: 'kg', qtyIn: out, qtyLeft: out,
    date: inp.date, expiry: addDays(inp.date, shelfDays(db.settings, 'roast')),
  });
  move(db, inp.date, lot, out, 'roast_out', ref);
  const p: Production = { id: ref, step: 'roast', date: inp.date, typeId: inp.typeId, form: 'roast', inputKg: inp.greenKg, outputQty: out, outputUnit: 'kg', outLotId: lot.id, outBatchNo: lot.batchNo, cuts };
  db.productions.push(p);
  return p;
}

export function grind(db: DB, inp: { typeId: string; roastKg: number; date: string }): Production {
  if (!(inp.roastKg > 0)) throw new OpError('Berat roast bean harus lebih dari 0');
  const ref = nid(db, 'P');
  const cuts = consume(db, bulkKey('roast', inp.typeId), inp.roastKg, inp.date, 'grind_in', ref);
  const out = r3(groundFromRoast(inp.roastKg, db.settings.grindLoss));
  const lot = newLot(db, {
    batchNo: batchNo(db, 'BK', inp.typeId, inp.date), kind: 'bulk', form: 'ground', typeId: inp.typeId, unit: 'kg', qtyIn: out, qtyLeft: out,
    date: inp.date, expiry: derivedExpiry(db, cuts, addDays(inp.date, shelfDays(db.settings, 'ground'))),
  });
  move(db, inp.date, lot, out, 'grind_out', ref);
  const p: Production = { id: ref, step: 'grind', date: inp.date, typeId: inp.typeId, form: 'ground', inputKg: inp.roastKg, outputQty: out, outputUnit: 'kg', outLotId: lot.id, outBatchNo: lot.batchNo, cuts };
  db.productions.push(p);
  return p;
}

export function pack(db: DB, inp: { typeId: string; form: Form; packId: string; qty: number; date: string }): Production {
  const pk = db.settings.packs.find((p) => p.id === inp.packId);
  if (!pk) throw new OpError('Ukuran kemasan tidak ditemukan');
  if (!(inp.qty > 0) || !Number.isInteger(inp.qty)) throw new OpError('Jumlah kemasan harus bilangan bulat > 0');
  const pouches = pouchStock(db, inp.packId);
  if (pouches < inp.qty) throw new OpError(`Stok kemasan ${pk.grams >= 1000 ? pk.grams / 1000 + ' kg' : pk.grams + ' g'} tidak cukup: tersedia ${pouches} pcs. Catat penerimaan kemasan dulu.`);
  const kg = r3((inp.qty * pk.grams) / 1000);
  const ref = nid(db, 'P');
  const cuts = consume(db, bulkKey(inp.form, inp.typeId), kg, inp.date, 'pack_in', ref, inp.form === 'green' ? (l) => !!l.sorted : undefined);
  const expiry = derivedExpiry(db, cuts, inp.form === 'green' ? undefined : addDays(inp.date, shelfDays(db.settings, inp.form)));
  const prefix = inp.form === 'green' ? 'PG' : inp.form === 'roast' ? 'PR' : 'PB';
  const lot = newLot(db, {
    batchNo: batchNo(db, prefix, inp.typeId, inp.date, `${pk.grams >= 1000 ? pk.grams / 1000 + 'K' : pk.grams}`), kind: 'pack', form: inp.form,
    typeId: inp.typeId, packId: inp.packId, unit: 'pcs', qtyIn: inp.qty, qtyLeft: inp.qty, date: inp.date, expiry,
  });
  move(db, inp.date, lot, inp.qty, 'pack_out', ref);
  const p: Production = { id: ref, step: 'pack', date: inp.date, typeId: inp.typeId, form: inp.form, packId: inp.packId, inputKg: kg, outputQty: inp.qty, outputUnit: 'pcs', outLotId: lot.id, outBatchNo: lot.batchNo, cuts };
  db.productions.push(p);
  return p;
}

/* ---------------- Penjualan ---------------- */

export interface SaleInput {
  customerId: string;
  at: string;
  lines: { skuKey: string; qty: number }[];
}

export function sell(db: DB, inp: SaleInput): Sale {
  const cust = db.customers.find((c) => c.id === inp.customerId);
  if (!cust) throw new OpError('Pelanggan belum dipilih');
  const lines = inp.lines.filter((l) => l.qty > 0);
  if (!lines.length) throw new OpError('Keranjang masih kosong');
  const date = inp.at.slice(0, 10);
  // validate everything first so a failed sale changes nothing
  for (const l of lines) {
    const avail = stockOf(db, l.skuKey, undefined, date);
    if (avail < l.qty) throw new OpError(`Stok tidak cukup untuk salah satu item (tersedia ${avail})`);
  }
  const id = nid(db, 'S');
  const no = `INV-${yymmdd(date)}-${String(nextSeq(db, 'inv')).padStart(4, '0')}`;
  const saleLines = lines.map((l) => {
    const [, typeId, form, packId] = l.skuKey.split('|');
    const grams = db.settings.packs.find((p) => p.id === packId)?.grams ?? 0;
    const price = skuPrice(db.settings, typeId, form as Form, grams) * (cust.segment === 'b2b' && grams >= 500 ? 0.95 : 1);
    const cuts = consume(db, l.skuKey, l.qty, date, 'sale', id);
    return { skuKey: l.skuKey, qty: l.qty, price: Math.round(price), cuts };
  });
  const sale: Sale = { id, no, at: inp.at, customerId: cust.id, segment: cust.segment, lines: saleLines, total: saleLines.reduce((a, l) => a + l.qty * l.price, 0) };
  db.sales.push(sale);
  return sale;
}

/* ---------------- Stock opname ---------------- */

/**
 * A count that looks like a typo needs a second look: more than the batch ever held,
 * or more than 10% away from the system stock. Returns the reason, or null when it looks normal.
 */
export function opnameWarning(lot: Pick<Lot, 'qtyIn' | 'qtyLeft' | 'unit'>, actual: number): string | null {
  const u = lot.unit;
  if (actual > lot.qtyIn + 1e-9) return `Jumlah fisik ${actual.toLocaleString('id-ID')} ${u} lebih besar dari jumlah awal batch (${lot.qtyIn.toLocaleString('id-ID')} ${u}).`;
  const diff = actual - lot.qtyLeft;
  if (Math.abs(diff) < 1e-9) return null;
  const pct = lot.qtyLeft > 0 ? (Math.abs(diff) / lot.qtyLeft) * 100 : 100;
  if (pct > 10) return `Selisih ${diff > 0 ? '+' : '−'}${Math.abs(r3(diff)).toLocaleString('id-ID')} ${u} (${Math.round(pct)}%) lebih dari 10% stok sistem.`;
  return null;
}

export function opname(db: DB, inp: { lotId: string; actual: number; reason: string; date: string; confirmed?: boolean }) {
  const lot = db.lots.find((l) => l.id === inp.lotId);
  if (!lot) throw new OpError('Batch tidak ditemukan');
  if (!(inp.actual >= 0)) throw new OpError('Jumlah fisik tidak valid');
  if (!inp.reason.trim()) throw new OpError('Alasan penyesuaian wajib diisi');
  const warn = opnameWarning(lot, inp.actual);
  if (warn && !inp.confirmed) throw new OpError(`${warn} Periksa lagi lalu konfirmasi.`);
  const diff = r3(inp.actual - lot.qtyLeft);
  const adj = { id: nid(db, 'A'), date: inp.date, lotId: lot.id, batchNo: lot.batchNo, itemKey: lotKey(lot), before: lot.qtyLeft, after: inp.actual, reason: inp.reason.trim() };
  db.adjustments.push(adj);
  lot.qtyLeft = r3(inp.actual);
  if (diff !== 0) move(db, inp.date, lot, diff, 'opname', adj.id, inp.reason.trim());
  return adj;
}

/* ---------------- queries ---------------- */

export function skuKeyOf(typeId: string, form: Form, packId: string) {
  return skuKey(typeId, form, packId);
}

export function activeLotsFifo(db: DB, key: string, asOf?: string) {
  return fifoOrder(lotsOf(db, key, asOf ? (l) => usableOn(l, asOf) : undefined));
}

/** Per-batch usage: what went in, what was taken out (sales, production, opname) and its movement log, newest first. */
export function batchUsage(db: DB, lotId: string) {
  const lot = db.lots.find((l) => l.id === lotId);
  if (!lot) throw new OpError('Batch tidak ditemukan');
  const log = db.movements.filter((m) => m.lotId === lotId);
  const out = r3(-log.filter((m) => m.qty < 0).reduce((a, m) => a + m.qty, 0));
  const sold = r3(-log.filter((m) => m.type === 'sale').reduce((a, m) => a + m.qty, 0));
  return { qtyIn: lot.qtyIn, used: out, sold, left: lot.qtyLeft, log: [...log].reverse() };
}

/** The item whose stock changed most recently (used to open Stok & Batch on what was just sold or produced). */
export function lastChangedItem(db: DB): string | undefined {
  return db.movements[db.movements.length - 1]?.itemKey;
}
