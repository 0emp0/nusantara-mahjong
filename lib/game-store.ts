import { useSyncExternalStore } from "react";

/**
 * A small localStorage-backed store, read with useSyncExternalStore so the
 * server render (defaults) and the client agree, and other tabs stay in sync.
 * Same pattern as the cart. Anything unreadable falls back to the defaults.
 */
export type Store<T> = {
  load: () => T;
  save: (patch: Partial<T>) => void;
  subscribe: (listener: () => void) => () => void;
  server: () => T;
};

export function createStore<T extends object>(key: string, fresh: T, parse: (raw: Record<string, unknown>) => T): Store<T> {
  let cache: T | null = null;
  const listeners = new Set<() => void>();

  const load = () => {
    if (cache) return cache;
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "null");
      cache = raw && typeof raw === "object" ? parse(raw) : fresh;
    } catch {
      cache = fresh;
    }
    return cache;
  };

  const save = (patch: Partial<T>) => {
    cache = { ...load(), ...patch };
    try {
      localStorage.setItem(key, JSON.stringify(cache));
    } catch {}
    listeners.forEach((l) => l());
  };

  const subscribe = (l: () => void) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      cache = null;
      l();
    };
    addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      removeEventListener("storage", onStorage);
    };
  };

  return { load, save, subscribe, server: () => fresh };
}

export function useStored<T>(store: Store<T>) {
  return useSyncExternalStore(store.subscribe, store.load, store.server);
}

/** A finite number from saved JSON, or the fallback. */
export const num = (v: unknown, fallback = 0) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
