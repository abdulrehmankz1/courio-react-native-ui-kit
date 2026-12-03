import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { storeKey } from './storage';

const PIN_KEY = storeKey('pin');

type Vault = { read: () => Promise<string | null>; write: (value: string) => Promise<void>; clear: () => Promise<void> };

// Keychain / Keystore on device; the web has no secure enclave, so it falls back to browser storage.
export const pinVault: Vault =
  Platform.OS === 'web'
    ? { read: () => AsyncStorage.getItem(PIN_KEY), write: (v) => AsyncStorage.setItem(PIN_KEY, v), clear: () => AsyncStorage.removeItem(PIN_KEY) }
    : {
        read: () => SecureStore.getItemAsync(PIN_KEY),
        write: (v) => SecureStore.setItemAsync(PIN_KEY, v, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }),
        clear: () => SecureStore.deleteItemAsync(PIN_KEY),
      };
