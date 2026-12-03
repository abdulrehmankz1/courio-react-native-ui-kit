import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';

import type { Address } from '@/services';
import { applyInbox, defaultAccessibility, resetSession, storeKey, useAuthStore, useInboxStore, useOnboardingStore, usePreferencesHydrated, usePreferencesStore, useProfileStore, useRoleStore, useSendDraftStore, useStoresHydrated } from '@/store';
import { resetAppState } from '@/test-utils';

const address = (id: string): Address => ({
  id, label: id, line1: `${id} Street`, area: 'SoHo', city: 'New York', country: 'US', lat: 40.72, lng: -74, contactName: 'Leila Haddad', phone: '+13475550142', isDefault: false, kind: 'other',
});

const persisted = async (name: string) => JSON.parse((await AsyncStorage.getItem(storeKey(name))) ?? 'null') as { state: Record<string, unknown>; version: number } | null;

beforeEach(async () => {
  resetAppState();
  await AsyncStorage.clear();
});

describe('persistence', () => {
  it('namespaces keys per store and version', () => {
    expect(storeKey('auth')).toBe('courio.auth.v1');
  });

  it('writes only data fields (no actions) to AsyncStorage', async () => {
    usePreferencesStore.getState().setTheme('dark');
    usePreferencesStore.getState().setPreset('ocean');
    const saved = await persisted('preferences');
    expect(saved?.state).toEqual({ theme: 'dark', preset: 'ocean', motion: 'system', textSize: 'default', haptics: true, appIcon: 'classic', soundsEnabled: true, volume: 0.7, tapSounds: false, launchSound: true, currency: 'USD', ...defaultAccessibility, motionBeforeSimple: null });
  });

  it('rehydrates persisted state', async () => {
    await AsyncStorage.setItem(storeKey('role'), JSON.stringify({ state: { role: 'rider', riderOnline: true }, version: 0 }));
    await useRoleStore.persist.rehydrate();
    expect(useRoleStore.getState()).toMatchObject({ role: 'rider', riderOnline: true });
  });

  it('reports preference hydration through usePreferencesHydrated', async () => {
    const { result } = await renderHook(() => usePreferencesHydrated());
    await act(async () => {
      await usePreferencesStore.persist.rehydrate();
    });
    expect(result.current).toBe(true);
  });

  it('reports launch hydration only once auth, onboarding and preferences have all restored', async () => {
    const { result } = await renderHook(() => useStoresHydrated());
    await act(async () => {
      await Promise.all([useAuthStore.persist.rehydrate(), useOnboardingStore.persist.rehydrate(), usePreferencesStore.persist.rehydrate()]);
    });
    expect(result.current).toBe(true);
  });
});

describe('useAuthStore', () => {
  it('only locks a signed-in session and only unlocks a locked one', () => {
    const auth = useAuthStore.getState();
    auth.lock();
    expect(useAuthStore.getState().status).toBe('signedOut');
    auth.signIn();
    expect(useAuthStore.getState()).toMatchObject({ status: 'signedIn', userId: 'usr_leila' });
    auth.unlock();
    expect(useAuthStore.getState().status).toBe('signedIn');
    auth.lock();
    expect(useAuthStore.getState().status).toBe('locked');
    auth.unlock();
    expect(useAuthStore.getState().status).toBe('signedIn');
    auth.signOut();
    expect(useAuthStore.getState()).toMatchObject({ status: 'signedOut', userId: null });
  });

  it('persists security settings', async () => {
    useAuthStore.getState().setPinSet(true);
    useAuthStore.getState().setBiometricEnabled(true);
    expect((await persisted('auth'))?.state).toMatchObject({ pinSet: true, biometricEnabled: true });
  });
});

describe('useRoleStore and useOnboardingStore', () => {
  it('forces rider offline when switching back to customer', () => {
    const role = useRoleStore.getState();
    role.setRole('rider');
    role.toggleRiderOnline();
    expect(useRoleStore.getState()).toMatchObject({ role: 'rider', riderOnline: true });
    role.setRole('customer');
    expect(useRoleStore.getState()).toMatchObject({ role: 'customer', riderOnline: false });
  });

  it('completes and resets onboarding without losing the language', () => {
    const onboarding = useOnboardingStore.getState();
    onboarding.setLanguage('ar');
    onboarding.setLocationAsked(true);
    onboarding.completeOnboarding();
    expect(useOnboardingStore.getState()).toMatchObject({ hasOnboarded: true, locationAsked: true, languageCode: 'ar' });
    onboarding.resetOnboarding();
    expect(useOnboardingStore.getState()).toMatchObject({ hasOnboarded: false, locationAsked: false, languageCode: 'ar' });
  });
});

describe('useSendDraftStore (send wizard)', () => {
  it('walks the wizard and resets to a fresh draft', () => {
    const draft = useSendDraftStore.getState();
    draft.setService('international');
    draft.setPickup(address('a'));
    draft.setDrop(address('b'));
    draft.setPackage({ weightKg: 4, fragile: true });
    draft.setVehicle('veh_car');
    draft.setSchedule({ mode: 'later', at: '2026-12-03T09:00:00-05:00' });
    draft.setRecipient({ name: 'Sam Okafor' });
    draft.setExtras({ insurance: true, coupon: 'MOVE25' });
    draft.setPaymentMethod('pm_wallet');

    const s = useSendDraftStore.getState();
    expect(s.international).toBe(true);
    expect(s.package).toMatchObject({ size: 'S', weightKg: 4, fragile: true, description: '' });
    expect(s.recipient).toEqual({ name: 'Sam Okafor', phone: '' });
    expect(s.extras).toEqual({ insurance: true, coupon: 'MOVE25', notes: '', express: false });

    s.swapPoints();
    expect(useSendDraftStore.getState().pickup?.id).toBe('b');
    expect(useSendDraftStore.getState().drop?.id).toBe('a');

    s.reset();
    const fresh = useSendDraftStore.getState();
    expect(fresh).toMatchObject({ service: 'send', pickup: null, drop: null, stops: [], vehicleId: null, paymentMethodId: null, international: false, schedule: { mode: 'now' } });
  });

  it('adds, reorders and removes stops', () => {
    const draft = useSendDraftStore.getState();
    ['s1', 's2', 's3'].forEach((id) => draft.addStop(address(id)));
    draft.reorderStops(0, 2);
    expect(useSendDraftStore.getState().stops.map((a) => a.id)).toEqual(['s2', 's3', 's1']);
    draft.reorderStops(5, 0);
    expect(useSendDraftStore.getState().stops.map((a) => a.id)).toEqual(['s2', 's3', 's1']);
    draft.removeStop('s3');
    expect(useSendDraftStore.getState().stops.map((a) => a.id)).toEqual(['s2', 's1']);
  });

  it('replaces stops, optionally with the final drop-off in one update', () => {
    const draft = useSendDraftStore.getState();
    draft.setDrop(address('d'));
    draft.setStops([address('x'), address('y')]);
    expect(useSendDraftStore.getState()).toMatchObject({ stops: [{ id: 'x' }, { id: 'y' }], drop: { id: 'd' } });
    draft.setStops([address('y')], address('x'));
    expect(useSendDraftStore.getState()).toMatchObject({ stops: [{ id: 'y' }], drop: { id: 'x' } });
  });

  it('is not persisted', async () => {
    useSendDraftStore.getState().setVehicle('veh_van');
    expect(await AsyncStorage.getItem(storeKey('send-draft'))).toBeNull();
  });
});

describe('useProfileStore (profile setup and edit profile)', () => {
  it('merges partial updates, keeps the avatar unless given, and persists', async () => {
    const { updateProfile } = useProfileStore.getState();
    updateProfile({ firstName: 'Amara', lastName: 'Okafor' }, 3);
    updateProfile({ email: 'amara@example.com' });
    expect(useProfileStore.getState()).toMatchObject({ overrides: { firstName: 'Amara', lastName: 'Okafor', email: 'amara@example.com' }, avatar: 3 });
    updateProfile({}, null);
    expect(useProfileStore.getState().avatar).toBeNull();
    expect((await persisted('profile'))?.state).toEqual({ overrides: { firstName: 'Amara', lastName: 'Okafor', email: 'amara@example.com' }, avatar: null });
  });
});

describe('cold start with a PIN', () => {
  test('a restored session with a PIN starts locked', async () => {
    await AsyncStorage.setItem(storeKey('auth'), JSON.stringify({ state: { status: 'signedIn', userId: 'usr_leila', pinSet: true }, version: 0 }));
    await useAuthStore.persist.rehydrate();
    expect(useAuthStore.getState().status).toBe('locked');
    await AsyncStorage.setItem(storeKey('auth'), JSON.stringify({ state: { status: 'signedIn', userId: 'usr_leila', pinSet: false }, version: 0 }));
    await useAuthStore.persist.rehydrate();
    expect(useAuthStore.getState().status).toBe('signedIn');
  });
});

describe('inbox', () => {
  test('read and dismissed ids apply to any list and clear on sign-out', async () => {
    const list = [{ id: 'a', read: false }, { id: 'b', read: false }, { id: 'c', read: true }];
    useInboxStore.getState().markRead(['a']);
    useInboxStore.getState().dismiss('b');
    expect(applyInbox(list, useInboxStore.getState())).toEqual([{ id: 'a', read: true }, { id: 'c', read: true }]);
    await resetSession();
    expect(useInboxStore.getState()).toMatchObject({ readIds: [], dismissedIds: [] });
  });
});
