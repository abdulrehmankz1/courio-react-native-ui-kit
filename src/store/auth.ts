import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { pinVault } from './pin-vault';
import { persistOptions } from './storage';

export type AuthStatus = 'signedOut' | 'signedIn' | 'locked';

export type AccountKind = 'personal' | 'business' | 'rider';

type AuthState = {
  status: AuthStatus;
  userId: string | null;
  accountType: AccountKind;
  pinSet: boolean;
  biometricEnabled: boolean;
  // Wrong PIN entries and the cooldown they trigger, persisted so a restart can't reset them.
  pinFailures: number;
  pinLockedUntil: number | null;
  signIn: (userId?: string) => void;
  signOut: () => void;
  lock: () => void;
  unlock: () => void;
  setAccountType: (type: AccountKind) => void;
  setPinSet: (value: boolean) => void;
  setBiometricEnabled: (value: boolean) => void;
  // Stores the app PIN in the secure vault and marks it as set.
  savePin: (pin: string) => Promise<void>;
  clearPin: () => Promise<void>;
  recordPinFailure: (now?: number) => number;
  clearPinFailures: () => void;
};

export const PIN_MAX_ATTEMPTS = 5;
export const PIN_COOLDOWN_EVERY = 3;
export const PIN_COOLDOWN_MS = 30_000;

// Wrong tries left before the next cooldown or, on the last round, before the session ends.
export const pinTriesLeft = (failures: number) => Math.max(0, Math.min(PIN_COOLDOWN_EVERY - (failures % PIN_COOLDOWN_EVERY), PIN_MAX_ATTEMPTS - failures));

const signedOutState = { status: 'signedOut', userId: null, accountType: 'personal', pinSet: false, biometricEnabled: false, pinFailures: 0, pinLockedUntil: null } as const;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...signedOutState,
      signIn: (userId = 'usr_leila') => set({ status: 'signedIn', userId }),
      // Ends the session and forgets this device's security setup; resetSession() also clears the other stores.
      signOut: () => {
        set(signedOutState);
        pinVault.clear().catch(() => undefined);
      },
      lock: () => {
        if (get().status === 'signedIn') set({ status: 'locked' });
      },
      unlock: () => {
        if (get().status === 'locked') set({ status: 'signedIn' });
      },
      setAccountType: (accountType) => set({ accountType }),
      setPinSet: (pinSet) => set({ pinSet }),
      setBiometricEnabled: (biometricEnabled) => set({ biometricEnabled }),
      savePin: async (pin) => {
        await pinVault.write(pin);
        set({ pinSet: true });
      },
      clearPin: async () => {
        await pinVault.clear();
        set({ pinSet: false });
      },
      recordPinFailure: (now = Date.now()) => {
        const pinFailures = get().pinFailures + 1;
        set({ pinFailures, pinLockedUntil: pinFailures % PIN_COOLDOWN_EVERY === 0 ? now + PIN_COOLDOWN_MS : get().pinLockedUntil });
        return pinFailures;
      },
      clearPinFailures: () => set({ pinFailures: 0, pinLockedUntil: null }),
    }),
    {
      ...persistOptions<AuthState>('auth', ({ status, userId, accountType, pinSet, biometricEnabled, pinFailures, pinLockedUntil }) => ({ status, userId, accountType, pinSet, biometricEnabled, pinFailures, pinLockedUntil })),
      // A fresh launch with a PIN always starts locked, even when a deep link skips the splash.
      onRehydrateStorage: () => (state) => {
        if (state?.pinSet) state.lock();
      },
    },
  ),
);
