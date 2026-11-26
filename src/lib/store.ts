/**
 * Mini-store en localStorage compartido entre islas de React (y pestañas).
 * Sin dependencias: useSyncExternalStore + evento "storage".
 */
import { useSyncExternalStore } from 'react';

export interface LocalStore<T> {
  get(): T;
  set(next: T | ((prev: T) => T)): void;
  subscribe(cb: () => void): () => void;
  initial: T;
}

export function createLocalStore<T>(key: string, initial: T): LocalStore<T> {
  let cache: T = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  const read = (): T => {
    if (typeof window === 'undefined') return initial;
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  };

  const emit = () => listeners.forEach((l) => l());

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === key) {
        cache = read();
        emit();
      }
    });
  }

  const get = (): T => {
    if (!loaded && typeof window !== 'undefined') {
      cache = read();
      loaded = true;
    }
    return cache;
  };

  return {
    initial,
    get,
    set(next) {
      const value = typeof next === 'function' ? (next as (p: T) => T)(get()) : next;
      cache = value;
      loaded = true;
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (err) {
        console.warn(`[TwentySeven] No se pudo guardar "${key}" en localStorage`, err);
        throw err;
      }
      emit();
    },
    subscribe(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
}

export function useLocalStore<T>(store: LocalStore<T>): T {
  return useSyncExternalStore(
    (cb) => store.subscribe(cb),
    () => store.get(),
    () => store.initial,
  );
}
