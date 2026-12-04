import { mean, stdev } from './forecast';

export interface RecInput {
  /** forecast next week, roast-bean SKUs (kg) */
  forecastRoastKg: number;
  /** forecast next week, bubuk SKUs (kg) */
  forecastGroundKg: number;
  /** forecast next week, green-bean SKUs sold as green (kg) */
  forecastGreenKg: number;
  /** already sold this week (Monday up to now), kg: this part of the forecast has left the stock already */
  soldRoastKg?: number;
  soldGroundKg?: number;
  soldGreenKg?: number;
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
  /** lead time of roasting: from deciding to roast until the coffee is ready to sell (weeks) */
  leadTimeWeeks: number;
  /** lead time of the green-bean supplier (days), from the supplier data; defaults to the roasting lead time */
  supplierLeadTimeDays?: number;
  /** weekly raw green-bean demand history (kg, before sortasi); defaults to the roast history converted to green */
  historyGreenRaw?: number[];
  roastYield: number;
  sortasiDefect: number;
  grindLoss: number;
}

export interface RecResult {
  forecastRoastEq: number; // F for the whole week, roast-equivalent
  soldRoastEq: number; // already sold this week, roast-equivalent
  demandRoastEq: number; // D = what is still to be sold this week
  sigma: number;
  avgWeekly: number;
  safetyStock: number; // SS
  reorderPoint: number; // ROP
  stockRoastEq: number;
  roastKg: number;
  greenNeededKg: number; // raw green for roasting
  greenDirectKg: number; // raw green for green-bean SKUs
  greenStockEqKg: number; // stock in raw-green equivalent
  greenSigma: number;
  greenAvgWeekly: number;
  greenSafetyStock: number; // SS of green bean, over the supplier lead time
  greenReorderPoint: number; // ROP of green bean
  greenAfterUseKg: number; // green stock left after this week's roasting and green SKUs
  greenToBuyKg: number;
  /** days from today until the green bean must be ordered at the latest (0 = today); null = no demand */
  buyInDays: number | null;
}

/**
 * Roast & purchase recommendation (per coffee type):
 *  F   = forecast roast + forecast bubuk ÷ (1 − grind loss)          (roast-equivalent kg, whole week)
 *  D   = max(0, F_roast − sold roast) + max(0, F_bubuk − sold bubuk) ÷ (1 − grind loss)
 *        (stock has already gone down by this week's sales, so only the rest of the week is still needed)
 *  SS  = z × σ(weekly demand) × √LT
 *  ROP = d̄ × LT + SS
 *  Roast kg = max(0, D + SS − stock roast-eq)
 *  Green needed = Roast kg ÷ yield ÷ (1 − sortasi)
 *  SS green  = z × σ(weekly raw-green demand) × √(LT supplier in weeks)
 *  ROP green = average weekly raw-green demand × LT supplier + SS green
 *  Green to buy = max(0, green needed + green-SKU demand ÷ (1 − sortasi) + SS green − green stock (raw-eq))
 *  Buy at the latest when the green left after this week's use reaches ROP green:
 *    days = max(0, (green left − ROP green) ÷ daily raw-green demand)
 */
export function computeRecommendation(i: RecInput): RecResult {
  const sr = i.soldRoastKg ?? 0;
  const sg = i.soldGroundKg ?? 0;
  const forecastRoastEq = i.forecastRoastKg + i.forecastGroundKg / (1 - i.grindLoss);
  const soldRoastEq = sr + sg / (1 - i.grindLoss);
  const demandRoastEq = Math.max(0, i.forecastRoastKg - sr) + Math.max(0, i.forecastGroundKg - sg) / (1 - i.grindLoss);
  const sigma = stdev(i.historyRoastEq);
  const avgWeekly = mean(i.historyRoastEq);
  const safetyStock = i.z * sigma * Math.sqrt(i.leadTimeWeeks);
  const reorderPoint = avgWeekly * i.leadTimeWeeks + safetyStock;
  const stockRoastEq = i.roastStockKg + i.groundStockKg / (1 - i.grindLoss);
  const roastKg = Math.max(0, demandRoastEq + safetyStock - stockRoastEq);
  const greenNeededKg = roastKg / i.roastYield / (1 - i.sortasiDefect);
  const greenDirectKg = Math.max(0, i.forecastGreenKg - (i.soldGreenKg ?? 0)) / (1 - i.sortasiDefect);
  const greenStockEqKg = i.greenUnsortedKg + i.greenSortedKg / (1 - i.sortasiDefect);
  const ltSupWeeks = (i.supplierLeadTimeDays ?? i.leadTimeWeeks * 7) / 7;
  const greenHist = i.historyGreenRaw ?? i.historyRoastEq.map((x) => x / i.roastYield / (1 - i.sortasiDefect));
  const greenSigma = stdev(greenHist);
  const greenAvgWeekly = mean(greenHist);
  const greenSafetyStock = i.z * greenSigma * Math.sqrt(ltSupWeeks);
  const greenReorderPoint = greenAvgWeekly * ltSupWeeks + greenSafetyStock;
  const greenAfterUseKg = greenStockEqKg - greenNeededKg - greenDirectKg;
  const greenToBuyKg = Math.max(0, greenSafetyStock - greenAfterUseKg);
  const daily = greenAvgWeekly / 7;
  const buyInDays = greenToBuyKg > 0 ? 0 : daily > 0 ? Math.max(0, Math.floor((greenAfterUseKg - greenReorderPoint) / daily)) : null;
  return {
    forecastRoastEq, soldRoastEq, demandRoastEq, sigma, avgWeekly, safetyStock, reorderPoint, stockRoastEq, roastKg, greenNeededKg, greenDirectKg, greenStockEqKg,
    greenSigma, greenAvgWeekly, greenSafetyStock, greenReorderPoint, greenAfterUseKg, greenToBuyKg, buyInDays,
  };
}

/** Safety stock and reorder point for a single item. */
export function safetyAndRop(history: number[], z: number, leadTimeWeeks: number) {
  const ss = z * stdev(history) * Math.sqrt(leadTimeWeeks);
  return { ss, rop: mean(history) * leadTimeWeeks + ss };
}
