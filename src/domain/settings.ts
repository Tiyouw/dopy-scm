/**
 * Limits for the settings people type in. Values outside them break the math
 * (e.g. sortasi 100% divides by 0 → "NaN kg"), so they are refused with a plain message.
 * Percent fields are given in % (4 = 4%).
 */
export type SettingKey =
  | 'sortasiPct' | 'grindLossPct' | 'roastYieldPct' | 'z' | 'leadTimeWeeks'
  | 'nearExpiryDays' | 'greenMonths' | 'roastWeeks' | 'groundWeeks' | 'price' | 'supplierLeadDays';

type Rule = { min: number; max: number; minIncl?: boolean; maxIncl?: boolean; int?: boolean; text: string };

export const SETTING_RULES: Record<SettingKey, Rule> = {
  sortasiPct: { min: 0, max: 50, maxIncl: false, text: 'Biji cacat sortasi harus 0 sampai kurang dari 50%' },
  grindLossPct: { min: 0, max: 50, maxIncl: false, text: 'Susut giling harus 0 sampai kurang dari 50%' },
  roastYieldPct: { min: 50, max: 100, text: 'Rendemen sangrai harus 50–100%' },
  z: { min: 0.5, max: 3, text: 'Nilai z harus 0,5 sampai 3 (mis. 1,65 = 95%)' },
  leadTimeWeeks: { min: 0, max: 8, minIncl: false, text: 'Lead time sangrai harus lebih dari 0 dan paling lama 8 minggu' },
  nearExpiryDays: { min: 0, max: 365, int: true, text: 'Peringatan kedaluwarsa harus 0–365 hari (bilangan bulat)' },
  greenMonths: { min: 1, max: 36, text: 'Umur simpan green bean harus 1–36 bulan' },
  roastWeeks: { min: 1, max: 52, text: 'Umur simpan roast bean harus 1–52 minggu' },
  groundWeeks: { min: 1, max: 52, text: 'Umur simpan bubuk harus 1–52 minggu' },
  price: { min: 0, max: 100_000_000, text: 'Harga harus 0 atau lebih' },
  supplierLeadDays: { min: 1, max: 90, int: true, text: 'Lead time pemasok harus 1–90 hari' },
};

/** Parses what was typed; returns the number or an error message. An empty field is an error, never 0. */
export function checkSetting(key: SettingKey, raw: string | number): { ok: true; value: number } | { ok: false; error: string } {
  const r = SETTING_RULES[key];
  const s = typeof raw === 'number' ? String(raw) : raw.trim().replace(',', '.');
  if (s === '') return { ok: false, error: 'Belum diisi. ' + r.text };
  const v = Number(s);
  const lowOk = r.minIncl === false ? v > r.min : v >= r.min;
  const highOk = r.maxIncl === false ? v < r.max : v <= r.max;
  if (!Number.isFinite(v) || !lowOk || !highOk || (r.int && !Number.isInteger(v))) return { ok: false, error: r.text };
  return { ok: true, value: v };
}
