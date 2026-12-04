export type Form = 'green' | 'roast' | 'ground';
export const FORMS: Form[] = ['green', 'roast', 'ground'];

export interface CoffeeType {
  id: string;
  name: string;
  code: string;
}

export interface Pack {
  id: string;
  grams: number;
}

export interface Settings {
  coffeeTypes: CoffeeType[];
  formLabels: Record<Form, string>;
  packs: Pack[];
  /** fraction of green bean removed at sortasi (0.04 = 4%) */
  sortasiDefect: number;
  /** roast kg out per green kg in (0.82) */
  roastYield: number;
  /** fraction lost when grinding (0.01) */
  grindLoss: number;
  shelfLife: { greenMonths: number; roastWeeks: number; groundWeeks: number };
  nearExpiryDays: number;
  z: number;
  leadTimeWeeks: number;
  /** selling price per kg, by coffee type id then form */
  pricePerKg: Record<string, Record<Form, number>>;
}

export interface Supplier {
  id: string;
  name: string;
  kind: 'green' | 'packaging';
  typeId?: string;
  city: string;
  phone: string;
  leadTimeDays: number;
}

export interface Customer {
  id: string;
  name: string;
  segment: 'b2b' | 'retail';
  phone?: string;
}

export interface Lot {
  id: string;
  batchNo: string;
  kind: 'bulk' | 'pack';
  form: Form;
  typeId: string;
  packId?: string;
  unit: 'kg' | 'pcs';
  qtyIn: number;
  qtyLeft: number;
  /** production / receiving date, ISO yyyy-mm-dd */
  date: string;
  expiry: string;
  /** only for green bulk lots */
  sorted?: boolean;
  supplierId?: string;
  seq: number;
}

export interface Cut {
  lotId: string;
  batchNo: string;
  qty: number;
}

export interface Receipt {
  id: string;
  kind: 'green' | 'packaging';
  supplierId: string;
  typeId?: string;
  item?: string;
  /** packaging receipts: the pouch size received */
  packId?: string;
  qty: number;
  unit: 'kg' | 'pcs';
  unitPrice: number;
  date: string;
  expectedDate: string;
  batchNo: string;
  lotId?: string;
  defectKg?: number;
}

export type ProductionStep = 'sortasi' | 'roast' | 'grind' | 'pack';

export interface Production {
  id: string;
  step: ProductionStep;
  date: string;
  typeId: string;
  form: Form;
  packId?: string;
  inputKg: number;
  outputQty: number;
  outputUnit: 'kg' | 'pcs';
  defectKg?: number;
  outLotId?: string;
  outBatchNo?: string;
  cuts: Cut[];
}

export interface SaleLine {
  skuKey: string;
  qty: number;
  price: number;
  cuts: Cut[];
}

export interface Sale {
  id: string;
  no: string;
  /** ISO datetime yyyy-mm-ddThh:mm */
  at: string;
  customerId: string;
  segment: 'b2b' | 'retail';
  lines: SaleLine[];
  total: number;
}

export type MovementType = 'receive' | 'sortasi' | 'roast_in' | 'roast_out' | 'grind_in' | 'grind_out' | 'pack_in' | 'pack_out' | 'sale' | 'opname';

export interface Movement {
  id: string;
  date: string;
  itemKey: string;
  lotId: string;
  batchNo: string;
  qty: number;
  unit: 'kg' | 'pcs';
  type: MovementType;
  ref: string;
  note?: string;
}

export interface Adjustment {
  id: string;
  date: string;
  lotId: string;
  batchNo: string;
  itemKey: string;
  before: number;
  after: number;
  reason: string;
}

export interface DB {
  version: number;
  seededAt: string;
  /** local date (yyyy-mm-dd) the sample data was generated for */
  seedRef?: string;
  /** revision, +1 on every saved change; a save is refused when the stored copy moved on (another tab) */
  rev?: number;
  settings: Settings;
  suppliers: Supplier[];
  customers: Customer[];
  lots: Lot[];
  receipts: Receipt[];
  productions: Production[];
  sales: Sale[];
  movements: Movement[];
  adjustments: Adjustment[];
  seq: Record<string, number>;
}

export interface Sku {
  key: string;
  typeId: string;
  form: Form;
  packId: string;
  grams: number;
}
