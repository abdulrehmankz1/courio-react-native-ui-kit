import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type PersistOptions } from 'zustand/middleware';

export const persistStorage = createJSONStorage(() => AsyncStorage);

export const storeKey = (name: string) => `courio.${name}.v1`;

// Bump when a persisted shape changes in a way defaults cannot cover, and handle the old version in `migrate`.
export const STORE_VERSION = 1;

const isPlainObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

// Saved values win, but keys added to the defaults after the data was saved keep their default.
export function deepMerge<T>(defaults: T, saved: unknown): T {
  if (!isPlainObject(defaults) || !isPlainObject(saved)) return (saved === undefined ? defaults : saved) as T;
  const out: Record<string, unknown> = { ...defaults };
  for (const [key, value] of Object.entries(saved)) out[key] = key in defaults ? deepMerge((defaults as Record<string, unknown>)[key], value) : value;
  return out as T;
}

// One persist config for every store: versioned, migratable and merged deeply over the current defaults.
export function persistOptions<S extends object, P = Partial<S>>(
  name: string,
  partialize: (state: S) => P,
  migrate: (persisted: unknown, version: number) => unknown = (persisted) => persisted,
): PersistOptions<S, P> {
  return {
    name: storeKey(name),
    storage: persistStorage as PersistOptions<S, P>['storage'],
    version: STORE_VERSION,
    partialize,
    migrate: (persisted, version) => migrate(persisted, version) as P,
    merge: (persisted, current) => deepMerge(current, persisted),
  };
}
