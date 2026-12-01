import { today, weekStart } from './dates';
import { DB_VERSION } from './seed';
import type { DB } from './types';

/** Local date (yyyy-mm-dd) the demo data was generated for. */
export function seedDateOf(db: Pick<DB, 'seedRef' | 'seededAt'>): string {
  if (db.seedRef) return db.seedRef;
  const d = new Date(db.seededAt);
  return Number.isNaN(d.getTime()) ? '1970-01-01' : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Why the stored data can't be used as is (null = fine).
 * The sample data is built around "this week": its last 16 complete weeks feed Tabel 2 and the forecast.
 * Data generated in an earlier week would leave recent weeks empty (MAPE in the hundreds), so it is rebuilt.
 */
export function staleReason(db: DB | null, ref = today()): 'empty' | 'version' | 'old-week' | null {
  if (!db) return 'empty';
  if (db.version !== DB_VERSION) return 'version';
  if (weekStart(seedDateOf(db)) < weekStart(ref)) return 'old-week';
  return null;
}

