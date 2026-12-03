import AsyncStorage from '@react-native-async-storage/async-storage';

import { defaultNotificationPrefs, useNotificationPrefs } from '@/features/settings/notification-prefs';
import { defaultPrivacyPrefs, usePrivacyPrefs } from '@/features/settings/privacy-prefs';
import { useCustomThemeStore } from '@/store/custom-theme';
import { deepMerge, STORE_VERSION, storeKey, usePreferencesStore } from '@/store';

beforeEach(() => AsyncStorage.clear());

const save = (name: string, state: unknown, version = 0) => AsyncStorage.setItem(storeKey(name), JSON.stringify({ state, version }));

describe('persisted store versions and merging', () => {
  it('deepMerge keeps new default keys and prefers saved values', () => {
    expect(deepMerge({ a: 1, nested: { x: true, y: 'new' }, list: [1] }, { a: 2, nested: { x: false }, list: [9, 8] })).toEqual({ a: 2, nested: { x: false, y: 'new' }, list: [9, 8] });
    expect(deepMerge({ a: 1 }, undefined)).toEqual({ a: 1 });
  });

  it('writes the current version', async () => {
    usePrivacyPrefs.getState().setPref('analytics', true);
    const saved = JSON.parse((await AsyncStorage.getItem(storeKey('privacy-prefs'))) ?? 'null') as { version: number };
    expect(saved.version).toBe(STORE_VERSION);
  });

  it('an old saved privacy shape gains the keys added later', async () => {
    await save('privacy-prefs', { prefs: { analytics: true }, exportRequestedAt: null });
    await usePrivacyPrefs.persist.rehydrate();
    expect(usePrivacyPrefs.getState().prefs).toEqual({ ...defaultPrivacyPrefs, analytics: true });
  });

  it('an old saved notification shape gains the channels added later', async () => {
    await save('notification-prefs', { enabled: false, prefs: { offers: true } });
    await useNotificationPrefs.persist.rehydrate();
    expect(useNotificationPrefs.getState()).toMatchObject({ enabled: false, prefs: { ...defaultNotificationPrefs, offers: true } });
  });

  it('an old saved preferences shape gains new settings', async () => {
    await save('preferences', { theme: 'dark' });
    await usePreferencesStore.persist.rehydrate();
    expect(usePreferencesStore.getState()).toMatchObject({ theme: 'dark', preset: 'courio', currency: 'USD', haptics: true });
  });

  it('drops an invalid saved custom brand instead of reaching the theme provider', async () => {
    await save('custom-theme', { brand: { primary: 'not-a-colour', primaryLabel: 'auto', neutral: 'warm', radiusScale: 1 } });
    await useCustomThemeStore.persist.rehydrate();
    expect(useCustomThemeStore.getState().brand).toBeNull();
    await save('custom-theme', { brand: { primary: '#FF6A1A', primaryLabel: 'auto', neutral: 'warm', radiusScale: 1 } });
    await useCustomThemeStore.persist.rehydrate();
    expect(useCustomThemeStore.getState().brand?.primary).toBe('#FF6A1A');
  });
});
