import type { DB } from '../domain/types';

/** Swappable persistence boundary. Replace with a cloud implementation later. */
export interface DataRepository {
  load(): Promise<DB | null>;
  save(db: DB): Promise<void>;
  clear(): Promise<void>;
}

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
  async save(db: DB) {
    await this.tx('readwrite', (s) => s.put(db, KEY));
  }
  async clear() {
    await this.tx('readwrite', (s) => s.delete(KEY));
  }
}

/** Fallback when IndexedDB is unavailable (e.g. some private modes). */
export class MemoryRepository implements DataRepository {
  private v: DB | null = null;
  async load() {
    return this.v;
  }
  async save(db: DB) {
    this.v = db;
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
