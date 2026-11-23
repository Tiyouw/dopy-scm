import { useSyncExternalStore } from 'react';
import { buildSeed, DB_VERSION } from '../domain/seed';
import type { DB } from '../domain/types';
import { createRepository, MemoryRepository, type DataRepository } from './repository';

let repo: DataRepository = createRepository();
let state: DB | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export async function initStore(): Promise<void> {
  let loaded: DB | null = null;
  try {
    loaded = await repo.load();
  } catch {
    repo = new MemoryRepository();
  }
  if (!loaded || loaded.version !== DB_VERSION) {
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
  void repo.save(draft).catch(() => undefined);
  return out;
}

export async function resetDemo(): Promise<void> {
  await repo.clear().catch(() => undefined);
  state = buildSeed();
  await repo.save(state).catch(() => undefined);
  emit();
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
