import AsyncStorage from '@react-native-async-storage/async-storage';
import fs from 'node:fs';
import path from 'node:path';

import { useCustomsStore } from '@/features/send/customs-store';
import { useOrderActivityStore } from '@/features/orders/store';
import { useRiderJobStore } from '@/features/rider/store';
import { useNotificationPrefs } from '@/features/settings/notification-prefs';
import { usePrivacyPrefs } from '@/features/settings/privacy-prefs';
import { useArrivalClock } from '@/features/tracking/arrival-clock';
import { seedTrip, tripCount } from '@/features/tracking/hooks/use-live-progress';
import { addCard, getAddresses, setServiceLatency, getTransactions, getWallet, saveAddress, topUpWallet, type Address } from '@/services';
import { PERSISTED_USER_KEYS, resetSession, sessionResetNames, storeKey, useHandoffStore, useOnboardingStore, usePreferencesStore } from '@/store';

const SRC = path.join(__dirname, '..', '..');

// Stores that hold only device settings or transient UI, with the reason they survive sign-out.
const DEVICE_STORES: Record<string, string> = {
  'accessibility/announce.ts': 'screen reader queue',
  'accessibility/device.ts': 'OS accessibility flags',
  'accessibility/visual-alerts.ts': 'flash overlay state',
  'design-system/components/Toast.tsx': 'visible toasts',
  'features/showcase/island-store.ts': 'showcase demo toggle',
  'features/discovery/address-store.ts': 'refetch counter; the addresses themselves are reset by resetDemoData',
  'store/onboarding.ts': 'language and first-run flags of the device',
  'store/preferences.ts': 'theme, text size, motion, sounds and accessibility',
  'store/custom-theme.ts': 'custom theme colours of the device',
  'test-utils/providers.tsx': 'test helper',
};

// Reset directly by resetSession in src/store/session.ts.
const CORE_STORES = ['store/auth.ts', 'store/handoff.ts', 'store/inbox.ts', 'store/profile.ts', 'store/rider.ts', 'store/role.ts', 'store/send-draft.ts'];

function zustandStores(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== '__tests__' && entry.name !== 'app') zustandStores(full, out);
    } else if (/\.tsx?$/.test(entry.name) && /from 'zustand'/.test(fs.readFileSync(full, 'utf8'))) {
      out.push(path.relative(SRC, full).split(path.sep).join('/'));
    }
  }
  return out;
}

describe('resetSession covers every store', () => {
  const stores = zustandStores(SRC);
  const session = fs.readFileSync(path.join(SRC, 'store', 'session.ts'), 'utf8');

  test('finds the stores', () => {
    expect(stores.length).toBeGreaterThan(15);
  });

  test.each(stores)('%s is reset on sign-out or listed as device-only', (file) => {
    if (DEVICE_STORES[file]) return;
    if (CORE_STORES.includes(file)) {
      expect(session).toContain(`from './${path.basename(file, '.ts')}'`);
      return;
    }
    expect(fs.readFileSync(path.join(SRC, file), 'utf8')).toMatch(/onSessionReset\('/);
  });

  test('every feature store registered its reset', () => {
    expect(sessionResetNames()).toEqual(expect.arrayContaining(['orderActivity', 'riderJob', 'customs', 'privacyPrefs', 'notificationPrefs', 'arrivalClock']));
  });
});

describe('resetSession clears personal data', () => {
  beforeAll(() => setServiceLatency(0));
  afterAll(() => setServiceLatency(1));

  const place: Omit<Address, 'id'> = { label: 'Gym', line1: '1 Test St', area: 'SoHo', city: 'New York', country: 'US', lat: 40.72, lng: -74, contactName: 'A', phone: '+13475550142', isDefault: false, kind: 'other' };

  test('wipes feature stores and the mock backend but keeps device settings', async () => {
    const before = { addresses: (await getAddresses()).length, transactions: (await getTransactions()).length, balance: (await getWallet()).balance.amount };
    useOrderActivityStore.getState().setInstructions('ord_48213', { preference: 'door', gateCode: '4512#', note: 'Blue door', ringBell: false, remember: true });
    useRiderJobStore.setState({ offer: { id: 'req_1' } as never });
    useCustomsStore.getState().updateItem(useCustomsStore.getState().items[0].id, { description: 'Watch', value: '900' });
    usePrivacyPrefs.getState().setPref('analytics', true);
    usePrivacyPrefs.getState().requestExport();
    useNotificationPrefs.getState().setEnabled(false);
    useArrivalClock.getState().watch('ord_48213', 'dropoff');
    seedTrip('ord_48213', 60_000);
    useHandoffStore.getState().courierArrived('ord_48213', 'dropoff');
    await saveAddress(place);
    await topUpWallet(25, 'pm_wallet', 'TEST');
    await addCard({ last4: '4242', brand: 'visa', holder: 'A B', expiry: '12/30' });
    usePreferencesStore.getState().setTheme('dark');
    usePreferencesStore.getState().setAccessibility({ highContrast: true });
    useOnboardingStore.getState().setLanguage('fr');

    await resetSession();

    expect(useOrderActivityStore.getState().instructions).toEqual({});
    expect(useRiderJobStore.getState().offer).toBeUndefined();
    expect(useCustomsStore.getState().items).toHaveLength(1);
    expect(useCustomsStore.getState().items[0].description).toBe('');
    expect(usePrivacyPrefs.getState()).toMatchObject({ exportRequestedAt: null, prefs: { analytics: false } });
    expect(useNotificationPrefs.getState().enabled).toBe(true);
    expect(useArrivalClock.getState().pending).toEqual({});
    expect(tripCount()).toBe(0);
    expect(useHandoffStore.getState().orderId).toBeNull();
    expect((await getAddresses()).length).toBe(before.addresses);
    expect((await getTransactions()).length).toBe(before.transactions);
    expect((await getWallet()).balance.amount).toBe(before.balance);
    for (const name of PERSISTED_USER_KEYS) expect(await AsyncStorage.getItem(storeKey(name))).toBeNull();
    expect(usePreferencesStore.getState()).toMatchObject({ theme: 'dark', highContrast: true });
    expect(useOnboardingStore.getState().languageCode).toBe('fr');
  });

  test('analytics is off until the user opts in', () => {
    usePrivacyPrefs.getState().reset();
    expect(usePrivacyPrefs.getState().prefs.analytics).toBe(false);
  });
});
