import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { onSessionReset, persistOptions } from '@/store';

export type PrivacyKey = 'analytics' | 'personalisedOffers' | 'shareLocationWithCourier' | 'contactsSync';

type PrivacyPrefsState = {
  prefs: Record<PrivacyKey, boolean>;
  exportRequestedAt: string | null;
  setPref: (key: PrivacyKey, value: boolean) => void;
  requestExport: () => void;
  reset: () => void;
};

// Analytics and offers stay off until the user opts in, as the privacy policy promises.
export const defaultPrivacyPrefs: Record<PrivacyKey, boolean> = { analytics: false, personalisedOffers: false, shareLocationWithCourier: true, contactsSync: false };

export const usePrivacyPrefs = create<PrivacyPrefsState>()(
  persist(
    (set) => ({
      prefs: defaultPrivacyPrefs,
      exportRequestedAt: null,
      setPref: (key, value) => set((s) => ({ prefs: { ...s.prefs, [key]: value } })),
      requestExport: () => set({ exportRequestedAt: new Date().toISOString() }),
      reset: () => set({ prefs: defaultPrivacyPrefs, exportRequestedAt: null }),
    }),
    persistOptions<PrivacyPrefsState>('privacy-prefs', ({ prefs, exportRequestedAt }) => ({ prefs, exportRequestedAt })),
  ),
);

onSessionReset('privacyPrefs', () => usePrivacyPrefs.getState().reset());
