import { useSyncExternalStore } from 'react';

import { useAuthStore } from './auth';
import { useOnboardingStore } from './onboarding';
import { usePreferencesStore } from './preferences';

const launchStores = [useAuthStore, useOnboardingStore, usePreferencesStore] as const;

const subscribe = (onChange: () => void) => {
  const offs = launchStores.flatMap((s) => [s.persist.onHydrate(onChange), s.persist.onFinishHydration(onChange)]);
  return () => offs.forEach((off) => off());
};

const getHydrated = () => launchStores.every((s) => s.persist.hasHydrated());

// True once every store the launch routing reads (auth, onboarding, preferences) has restored from storage.
export function useStoresHydrated() {
  return useSyncExternalStore(subscribe, getHydrated, getHydrated);
}
