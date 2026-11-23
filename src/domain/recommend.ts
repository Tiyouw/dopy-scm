import { mean, stdev } from './forecast';

export interface RecInput {
  /** forecast next week, roast-bean SKUs (kg) */
  forecastRoastKg: number;
  /** forecast next week, bubuk SKUs (kg) */
  forecastGroundKg: number;
  /** forecast next week, green-bean SKUs sold as green (kg) */
  forecastGreenKg: number;
  /** weekly roast-equivalent demand history (kg) used for σ */
  historyRoastEq: number[];
  /** stock of roast bean, bulk + packed (kg) */
  roastStockKg: number;
  /** stock of bubuk, bulk + packed (kg) */
  groundStockKg: number;
  /** green bean already sorted (kg) */
  greenSortedKg: number;
  /** green bean not yet sorted (kg) */
  greenUnsortedKg: number;
  z: number;
  leadTimeWeeks: number;
  roastYield: number;
  sortasiDefect: number;
  grindLoss: number;
}

export interface RecResult {
  demandRoastEq: number; // F
  sigma: number;
  avgWeekly: number;
  safetyStock: number; // SS
  reorderPoint: number; // ROP
  stockRoastEq: number;
  roastKg: number;
  greenNeededKg: number; // raw green for roasting
  greenDirectKg: number; // raw green for green-bean SKUs
  greenStockEqKg: number; // stock in raw-green equivalent
  greenToBuyKg: number;
}

/**
 * Roast & purchase recommendation (per coffee type):
 *  F   = forecast roast + forecast bubuk ÷ (1 − grind loss)          (roast-equivalent kg)
 *  SS  = z × σ(weekly demand) × √LT
 *  ROP = d̄ × LT + SS
 *  Roast kg = max(0, F + SS − stock roast-eq)
 *  Green needed = Roast kg ÷ yield ÷ (1 − sortasi)
 *  Green to buy = max(0, green needed + green-SKU demand ÷ (1 − sortasi) − green stock (raw-eq))
 */
export function computeRecommendation(i: RecInput): RecResult {
  const demandRoastEq = i.forecastRoastKg + i.forecastGroundKg / (1 - i.grindLoss);
  const sigma = stdev(i.historyRoastEq);
  const avgWeekly = mean(i.historyRoastEq);
  const safetyStock = i.z * sigma * Math.sqrt(i.leadTimeWeeks);
  const reorderPoint = avgWeekly * i.leadTimeWeeks + safetyStock;
  const stockRoastEq = i.roastStockKg + i.groundStockKg / (1 - i.grindLoss);
  const roastKg = Math.max(0, demandRoastEq + safetyStock - stockRoastEq);
  const greenNeededKg = roastKg / i.roastYield / (1 - i.sortasiDefect);
  const greenDirectKg = i.forecastGreenKg / (1 - i.sortasiDefect);
  const greenStockEqKg = i.greenUnsortedKg + i.greenSortedKg / (1 - i.sortasiDefect);
  const greenToBuyKg = Math.max(0, greenNeededKg + greenDirectKg - greenStockEqKg);
  return { demandRoastEq, sigma, avgWeekly, safetyStock, reorderPoint, stockRoastEq, roastKg, greenNeededKg, greenDirectKg, greenStockEqKg, greenToBuyKg };
}

/** Safety stock and reorder point for a single item. */
export function safetyAndRop(history: number[], z: number, leadTimeWeeks: number) {
  const ss = z * stdev(history) * Math.sqrt(leadTimeWeeks);
  return { ss, rop: mean(history) * leadTimeWeeks + ss };
}
