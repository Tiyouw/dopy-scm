import { keyLabel, packLabel, parseKey } from '../domain/inventory';
import type { DB, Form } from '../domain/types';

export const typeName = (db: DB, id: string) => db.settings.coffeeTypes.find((t) => t.id === id)?.name ?? id;
export const formName = (db: DB, f: Form) => db.settings.formLabels[f];
export const supplierName = (db: DB, id?: string) => db.suppliers.find((s) => s.id === id)?.name ?? '-';
export const customerName = (db: DB, id: string) => db.customers.find((c) => c.id === id)?.name ?? id;
export const label = (db: DB, key: string) => keyLabel(db.settings, key);
export const packName = (db: DB, packId?: string) => {
  const p = db.settings.packs.find((x) => x.id === packId);
  return p ? packLabel(p.grams) : '-';
};
export const formTone = (f: Form) => (f === 'green' ? 'green' : f === 'roast' ? 'roast' : 'ground') as 'green' | 'roast' | 'ground';
export const keyForm = (key: string) => parseKey(key).form;
export const FORM_COLORS: Record<Form, string> = { green: '#4f7a45', roast: '#b8672e', ground: '#5a4033' };
export const TYPE_COLORS = ['#b8672e', '#4f7a45', '#5a4033', '#c99a3c', '#7a5a9a'];
export const MOVE_LABEL: Record<string, string> = {
  receive: 'Penerimaan',
  sortasi: 'Sortasi (cacat)',
  roast_in: 'Sangrai (pakai)',
  roast_out: 'Sangrai (hasil)',
  grind_in: 'Giling (pakai)',
  grind_out: 'Giling (hasil)',
  pack_in: 'Kemas (pakai)',
  pack_out: 'Kemas (hasil)',
  sale: 'Penjualan',
  opname: 'Stock opname',
};
