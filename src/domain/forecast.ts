/** Forecasting: SMA-4 (the method of the proposal) and its accuracy, MAPE with the Lewis (1982) categories. */

export const round2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

/**
 * Simple Moving Average. Returns forecasts aligned to periods:
 * result[t] is the forecast for period t (0-based), result has length series.length + 1
 * (the last element is the forecast for the next, not yet observed period).
 * F(t+1) = [D(t) + D(t-1) + ... + D(t-n+1)] / n
 */
export function sma(series: number[], n = 4): (number | null)[] {
  const out: (number | null)[] = [];
  for (let t = 0; t <= series.length; t++) {
    if (t < n) out.push(null);
    else {
      let s = 0;
      for (let i = t - n; i < t; i++) s += series[i];
      out.push(s / n);
    }
  }
  return out;
}

export interface EvalRow {
  period: number; // 1-based
  actual: number;
  forecast: number | null;
  absError: number | null;
  errorPct: number | null;
}

/**
 * Builds the evaluation table. Error % is rounded to 2 decimals per row,
 * exactly like Tabel 2 of the proposal; MAPE is the mean of those rounded values.
 * Only periods >= fromPeriod (1-based) with a forecast are evaluated.
 */
export function evaluate(series: number[], forecasts: (number | null)[], fromPeriod = 1) {
  const rows: EvalRow[] = series.map((actual, i) => {
    const f = forecasts[i];
    const evaluated = f != null && i + 1 >= fromPeriod;
    const absError = evaluated ? Math.abs(actual - (f as number)) : null;
    const errorPct = evaluated && actual !== 0 ? round2(((absError as number) / actual) * 100) : null;
    return { period: i + 1, actual, forecast: f, absError, errorPct };
  });
  const errs = rows.map((r) => r.errorPct).filter((e): e is number => e != null);
  const mape = errs.length ? errs.reduce((a, b) => a + b, 0) / errs.length : null;
  const next = forecasts[series.length] ?? null;
  return { rows, mape, n: errs.length, next };
}

export function lewisCategory(mape: number | null): { label: string; tone: 'good' | 'ok' | 'warn' | 'bad' } {
  if (mape == null) return { label: '-', tone: 'warn' };
  if (mape < 10) return { label: 'Sangat akurat (highly accurate)', tone: 'good' };
  if (mape <= 20) return { label: 'Baik (good)', tone: 'ok' };
  if (mape <= 50) return { label: 'Cukup (reasonable)', tone: 'warn' };
  return { label: 'Tidak akurat (inaccurate)', tone: 'bad' };
}

/** SMA-4 forecast evaluated on weeks 5..n, as in Tabel 2 of the proposal. */
export function forecastSma4(series: number[]) {
  return evaluate(series, sma(series, 4), 5);
}

/** MAPE at or above this is no longer "sangat akurat" (Lewis 1982). */
export const ADAPTIVE_MAPE = 10;
export const ADAPTIVE_NOTE = 'akurasi kurang, pertimbangkan metode adaptif (proposal §6.3)';

/** The note shown only where SMA-4 is not accurate enough; null otherwise. */
export function adaptiveNote(mape: number | null): string | null {
  return mape != null && mape >= ADAPTIVE_MAPE ? ADAPTIVE_NOTE : null;
}

export function mean(xs: number[]): number {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
}

/** Sample standard deviation (n − 1). */
export function stdev(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
}
