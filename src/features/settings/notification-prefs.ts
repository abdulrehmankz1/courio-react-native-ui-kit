import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { onSessionReset, persistOptions } from '@/store';

import type { NotificationKey } from './data';

type NotificationPrefsState = {
  enabled: boolean;
  prefs: Record<NotificationKey, boolean>;
  setEnabled: (enabled: boolean) => void;
  setPref: (key: NotificationKey, value: boolean) => void;
  reset: () => void;
};

export const defaultNotificationPrefs: Record<NotificationKey, boolean> = {
  orderUpdates: true,
  courierNearby: true,
  delays: true,
  receipts: true,
  walletActivity: true,
  offers: false,
  news: false,
  push: true,
  email: true,
  sms: false,
};

export const useNotificationPrefs = create<NotificationPrefsState>()(
  persist(
    (set) => ({
      enabled: true,
      prefs: defaultNotificationPrefs,
      setEnabled: (enabled) => set({ enabled }),
      setPref: (key, value) => set((s) => ({ prefs: { ...s.prefs, [key]: value } })),
      reset: () => set({ enabled: true, prefs: defaultNotificationPrefs }),
    }),
    persistOptions<NotificationPrefsState>('notification-prefs', ({ enabled, prefs }) => ({ enabled, prefs })),
  ),
);

onSessionReset('notificationPrefs', () => useNotificationPrefs.getState().reset());
