/** Forecasting: SMA, WMA, SES and MAPE (Lewis 1982 categories). */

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

/** Weighted Moving Average, weights oldest → newest (default 1,2,3,4). */
export function wma(series: number[], weights = [1, 2, 3, 4]): (number | null)[] {
  const n = weights.length;
  const wsum = weights.reduce((a, b) => a + b, 0);
  const out: (number | null)[] = [];
  for (let t = 0; t <= series.length; t++) {
    if (t < n) out.push(null);
    else {
      let s = 0;
      for (let i = 0; i < n; i++) s += series[t - n + i] * weights[i];
      out.push(s / wsum);
    }
  }
  return out;
}

/**
 * Single Exponential Smoothing. F(1) = D(1) (initialisation),
 * F(t+1) = alpha·D(t) + (1 − alpha)·F(t).
 */
export function ses(series: number[], alpha: number): (number | null)[] {
  if (series.length === 0) return [null];
  const out: (number | null)[] = [series[0]];
  for (let t = 1; t <= series.length; t++) {
    const prev = out[t - 1] as number;
    out.push(alpha * series[t - 1] + (1 - alpha) * prev);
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
  // MAD (mean absolute deviation): average error in kg, easier to read than a percentage
  const abs = rows.map((r) => r.absError).filter((e): e is number => e != null);
  const mad = abs.length ? abs.reduce((a, b) => a + b, 0) / abs.length : null;
  const next = forecasts[series.length] ?? null;
  return { rows, mape, mad, n: errs.length, next };
}

export function lewisCategory(mape: number | null): { label: string; tone: 'good' | 'ok' | 'warn' | 'bad' } {
  if (mape == null) return { label: '-', tone: 'warn' };
  if (mape < 10) return { label: 'Sangat akurat (highly accurate)', tone: 'good' };
  if (mape <= 20) return { label: 'Baik (good)', tone: 'ok' };
  if (mape <= 50) return { label: 'Cukup (reasonable)', tone: 'warn' };
  return { label: 'Tidak akurat (inaccurate)', tone: 'bad' };
}

export type Method = 'SMA-4' | 'WMA-4' | 'SES';

/** Compares the three methods on the same evaluation window (periods 5..n). */
export function compareMethods(series: number[], alpha: number) {
  const from = 5;
  const res = {
    'SMA-4': evaluate(series, sma(series, 4), from),
    'WMA-4': evaluate(series, wma(series), from),
    SES: evaluate(series, ses(series, alpha), from),
  } as Record<Method, ReturnType<typeof evaluate>>;
  let best: Method = 'SMA-4';
  (Object.keys(res) as Method[]).forEach((m) => {
    const a = res[m].mape;
    const b = res[best].mape;
    if (a != null && (b == null || a < b - 1e-9)) best = m;
  });
  return { res, best };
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
