import type { Cut, Form, Lot, Settings, Sku } from './types';

/** Oldest first: by date, then by creation sequence. */
export function fifoOrder<T extends { date: string; seq: number }>(lots: T[]): T[] {
  return [...lots].sort((a, b) => (a.date === b.date ? a.seq - b.seq : a.date < b.date ? -1 : 1));
}

/**
 * Allocates qty from lots, oldest batch first.
 * Returns the cuts and the unmet shortfall (0 when fully covered).
 */
export function allocateFifo(
  lots: Pick<Lot, 'id' | 'batchNo' | 'qtyLeft' | 'date' | 'seq'>[],
  qty: number,
): { cuts: Cut[]; shortfall: number } {
  const cuts: Cut[] = [];
  let need = qty;
  for (const lot of fifoOrder(lots)) {
    if (need <= 1e-9) break;
    if (lot.qtyLeft <= 1e-9) continue;
    const take = Math.min(lot.qtyLeft, need);
    cuts.push({ lotId: lot.id, batchNo: lot.batchNo, qty: r3(take) });
    need -= take;
  }
  return { cuts, shortfall: need > 1e-9 ? r3(need) : 0 };
}

export const r3 = (x: number) => Math.round((x + Number.EPSILON) * 1000) / 1000;

/* ---------- yield conversions ---------- */

/** green kg after sortasi */
export const afterSortasi = (greenKg: number, defect: number) => greenKg * (1 - defect);
/** roast kg produced from green kg */
export const roastFromGreen = (greenKg: number, yieldRate: number) => greenKg * yieldRate;
/** green kg needed to produce roast kg */
export const greenForRoast = (roastKg: number, yieldRate: number) => roastKg / yieldRate;
/** ground kg produced from roast kg */
export const groundFromRoast = (roastKg: number, grindLoss: number) => roastKg * (1 - grindLoss);
/** roast kg needed for ground kg */
export const roastForGround = (groundKg: number, grindLoss: number) => groundKg / (1 - grindLoss);
/** raw (unsorted) green kg needed for roast kg: ÷ yield ÷ (1 − sortasi) */
export const rawGreenForRoast = (roastKg: number, yieldRate: number, defect: number) => roastKg / yieldRate / (1 - defect);

/* ---------- keys & SKUs ---------- */

export const bulkKey = (form: Form, typeId: string) => `B|${form}|${typeId}`;
export const skuKey = (typeId: string, form: Form, packId: string) => `S|${typeId}|${form}|${packId}`;

export function parseKey(key: string): { kind: 'bulk' | 'pack'; form: Form; typeId: string; packId?: string } {
  const p = key.split('|');
  if (p[0] === 'B') return { kind: 'bulk', form: p[1] as Form, typeId: p[2] };
  return { kind: 'pack', typeId: p[1], form: p[2] as Form, packId: p[3] };
}

export function lotKey(l: Pick<Lot, 'kind' | 'form' | 'typeId' | 'packId'>): string {
  return l.kind === 'bulk' ? bulkKey(l.form, l.typeId) : skuKey(l.typeId, l.form, l.packId!);
}

export function allSkus(s: Settings): Sku[] {
  const out: Sku[] = [];
  for (const t of s.coffeeTypes)
    for (const form of ['green', 'roast', 'ground'] as Form[])
      for (const p of [...s.packs].sort((a, b) => a.grams - b.grams))
        out.push({ key: skuKey(t.id, form, p.id), typeId: t.id, form, packId: p.id, grams: p.grams });
  return out;
}

export function packLabel(grams: number) {
  return grams >= 1000 ? `${grams / 1000} kg` : `${grams} g`;
}

export function keyLabel(s: Settings, key: string): string {
  const k = parseKey(key);
  const t = s.coffeeTypes.find((x) => x.id === k.typeId)?.name ?? k.typeId;
  const f = s.formLabels[k.form];
  if (k.kind === 'bulk') return `${f} ${t} (curah)`;
  const p = s.packs.find((x) => x.id === k.packId);
  return `${f} ${t} ${p ? packLabel(p.grams) : k.packId}`;
}

export function skuPrice(s: Settings, typeId: string, form: Form, grams: number): number {
  const perKg = s.pricePerKg[typeId]?.[form] ?? 0;
  const premium = grams <= 200 ? 1.1 : grams <= 500 ? 1.04 : 1;
  return Math.round((perKg * (grams / 1000) * premium) / 500) * 500;
}

export function shelfDays(s: Settings, form: Form): number {
  if (form === 'green') return Math.round(s.shelfLife.greenMonths * 30.4);
  if (form === 'roast') return s.shelfLife.roastWeeks * 7;
  return s.shelfLife.groundWeeks * 7;
}
