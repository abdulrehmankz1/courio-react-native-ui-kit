import AsyncStorage from '@react-native-async-storage/async-storage';

import { resetDemoData } from '@/services/demo-data';

import { useAuthStore } from './auth';
import { useHandoffStore } from './handoff';
import { useInboxStore } from './inbox';
import { pinVault } from './pin-vault';
import { useProfileStore } from './profile';
import { useRiderStore } from './rider';
import { useRoleStore } from './role';
import { useSendDraftStore } from './send-draft';
import { storeKey } from './storage';

type Reset = () => void;

const resetters = new Map<string, Reset>();

// Feature stores with personal data register here, so resetSession clears them without src/store importing features.
export function onSessionReset(name: string, reset: Reset) {
  resetters.set(name, reset);
}

export const sessionResetNames = () => [...resetters.keys()];

// Persisted feature stores are also wiped on disk, in case their module has not loaded yet.
export const PERSISTED_USER_KEYS = ['privacy-prefs', 'notification-prefs'] as const;

// Wipes everything tied to the signed-in user; device settings (theme, language, accessibility, sounds) stay.
export async function resetSession() {
  useAuthStore.getState().signOut();
  useProfileStore.getState().resetProfile();
  useRoleStore.setState({ role: 'customer', riderOnline: false });
  useSendDraftStore.getState().reset();
  useHandoffStore.getState().reset();
  useInboxStore.getState().reset();
  useRiderStore.getState().reset();
  resetters.forEach((reset) => reset());
  resetDemoData();
  await Promise.all([pinVault.clear(), ...PERSISTED_USER_KEYS.map((name) => AsyncStorage.removeItem(storeKey(name)))]).catch(() => undefined);
}
