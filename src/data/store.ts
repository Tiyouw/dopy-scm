import { useSyncExternalStore } from 'react';
import { seedDateOf, staleReason } from '../domain/freshness';
import { buildSeed, DB_VERSION } from '../domain/seed';
import type { DB } from '../domain/types';
import { createRepository, MemoryRepository, type DataRepository } from './repository';

let repo: DataRepository = createRepository();
let state: DB | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/*
 * Cross-tab sync. Each tab keeps the DB in memory; without this, a sale made as Kasir in one tab
 * stayed invisible in another tab (e.g. Owner on Stok & Batch) until a manual reload.
 * After every save we tell the other tabs, and they re-read IndexedDB. We also re-read when a tab
 * comes back into view, as a fallback where BroadcastChannel is missing.
 */
const channel: BroadcastChannel | null = (() => {
  try {
    return typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('dopy-scm-db') : null;
  } catch {
    return null;
  }
})();
let lastSaved = 0;
function persist(db: DB): Promise<void> {
  const stamp = Date.now();
  lastSaved = stamp;
  return repo
    .save(db)
    .then(() => channel?.postMessage({ type: 'saved', stamp }))
    .catch(() => undefined);
}
export async function reloadFromStorage(): Promise<void> {
  if (!state) return;
  try {
    const loaded = await repo.load();
    if (loaded && loaded.version === DB_VERSION) {
      state = loaded;
      emit();
    }
  } catch {
    /* keep the in-memory copy */
  }
}
channel?.addEventListener('message', (e) => {
  if (e.data?.type === 'saved' && e.data.stamp !== lastSaved) void reloadFromStorage();
});
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    // a tab left open into a new week: rebuild the sample data like a fresh load would
    if (state && staleReason(state) === 'old-week') void reseed(state);
    else void reloadFromStorage();
  });
}

async function reseed(old: DB) {
  notice = { from: seedDateOf(old) };
  noticeListeners.forEach((l) => l());
  state = buildSeed();
  emit();
  await persist(state);
}

/* banner shown once after the sample data was rebuilt automatically */
let notice: { from: string } | null = null;
const noticeListeners = new Set<() => void>();
export function useSeedNotice() {
  return useSyncExternalStore(
    (cb) => {
      noticeListeners.add(cb);
      return () => noticeListeners.delete(cb);
    },
    () => notice,
  );
}
export function dismissSeedNotice() {
  notice = null;
  noticeListeners.forEach((l) => l());
}

export async function initStore(): Promise<void> {
  let loaded: DB | null = null;
  try {
    loaded = await repo.load();
  } catch {
    repo = new MemoryRepository();
  }
  const why = staleReason(loaded);
  if (why) {
    if (loaded && why !== 'empty') notice = { from: seedDateOf(loaded) };
    loaded = buildSeed();
    await repo.save(loaded).catch(() => undefined);
  }
  state = loaded;
  emit();
}

export function getDB(): DB {
  if (!state) throw new Error('store not initialised');
  return state;
}

export function useDB(): DB {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state as DB,
  );
}

/** Runs fn on a copy of the DB; commits and persists only if fn succeeds. */
export function mutate<T>(fn: (db: DB) => T): T {
  const draft = structuredClone(getDB());
  const out = fn(draft);
  state = draft;
  emit();
  void persist(draft);
  return out;
}

export async function resetDemo(): Promise<void> {
  dismissSeedNotice();
  await repo.clear().catch(() => undefined);
  state = buildSeed();
  emit();
  await persist(state);
}

/* ---------- session (demo roles) ---------- */
export type Role = 'owner' | 'produksi' | 'kasir';
const SKEY = 'dopy-scm-role';
let role: Role | null = (() => {
  try {
    return (localStorage.getItem(SKEY) as Role | null) ?? null;
  } catch {
    return null;
  }
})();
const roleListeners = new Set<() => void>();
export function setRole(r: Role | null) {
  role = r;
  try {
    if (r) localStorage.setItem(SKEY, r);
    else localStorage.removeItem(SKEY);
  } catch {
    /* ignore */
  }
  roleListeners.forEach((l) => l());
}
export function useRole(): Role | null {
  return useSyncExternalStore(
    (cb) => {
      roleListeners.add(cb);
      return () => roleListeners.delete(cb);
    },
    () => role,
  );
}
