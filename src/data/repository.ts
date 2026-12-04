import type { DB } from '../domain/types';

/** Swappable persistence boundary. Replace with a cloud implementation later. */
export type SaveResult = 'ok' | 'conflict';

export interface DataRepository {
  load(): Promise<DB | null>;
  /**
   * Saves the whole DB. With `expectedRev`, only if the stored copy still has that revision
   * (compare-and-set); otherwise nothing is written and 'conflict' is returned.
   */
  save(db: DB, expectedRev?: number): Promise<SaveResult>;
  clear(): Promise<void>;
}

/** The check shared by the implementations. */
export const revMatches = (stored: DB | null | undefined, expectedRev?: number) =>
  expectedRev === undefined || !stored || (stored.rev ?? 0) === expectedRev;

const DB_NAME = 'dopy-scm';
const STORE = 'kv';
const KEY = 'db';

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Stores the whole demo database as one structured-clone value in IndexedDB. */
export class IndexedDbRepository implements DataRepository {
  private conn: Promise<IDBDatabase> | null = null;
  private db() {
    return (this.conn ??= openIdb());
  }
  private async tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const d = await this.db();
    return new Promise((resolve, reject) => {
      const t = d.transaction(STORE, mode);
      const req = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(req.result);
      t.onerror = () => reject(t.error);
    });
  }
  async load() {
    return ((await this.tx('readonly', (s) => s.get(KEY))) as DB | undefined) ?? null;
  }
  async save(db: DB, expectedRev?: number): Promise<SaveResult> {
    const d = await this.db();
    // read and write in one transaction, so no other tab can save in between
    return new Promise((resolve, reject) => {
      const t = d.transaction(STORE, 'readwrite');
      const st = t.objectStore(STORE);
      let result: SaveResult = 'ok';
      const get = st.get(KEY);
      get.onsuccess = () => {
        if (revMatches(get.result as DB | undefined, expectedRev)) st.put(db, KEY);
        else result = 'conflict';
      };
      t.oncomplete = () => resolve(result);
      t.onerror = () => reject(t.error);
    });
  }
  async clear() {
    await this.tx('readwrite', (s) => s.delete(KEY));
  }
}

/** Fallback when IndexedDB is unavailable (e.g. some private modes). */
export class MemoryRepository implements DataRepository {
  private v: DB | null = null;
  async load() {
    return this.v ? structuredClone(this.v) : null;
  }
  async save(db: DB, expectedRev?: number): Promise<SaveResult> {
    if (!revMatches(this.v, expectedRev)) return 'conflict';
    this.v = structuredClone(db);
    return 'ok';
  }
  async clear() {
    this.v = null;
  }
}

export function createRepository(): DataRepository {
  try {
    if (typeof indexedDB !== 'undefined') return new IndexedDbRepository();
  } catch {
    /* ignore */
  }
  return new MemoryRepository();
}
