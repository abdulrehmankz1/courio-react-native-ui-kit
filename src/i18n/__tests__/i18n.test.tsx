import type { ReactNode } from 'react';
import { I18nManager, Platform } from 'react-native';

import { DirectionProvider, useLtrRun } from '@/design-system';

import { useOnboardingStore } from '@/store';
import { act, renderHook } from '@/test-utils';

import { catalogueCoverage, isRtlLanguage, translate, useLayoutDirection, useT } from '..';

afterEach(() => {
  jest.restoreAllMocks();
  useOnboardingStore.getState().setLanguage('en');
});

test('translates chrome with an English fallback', () => {
  expect(translate('es', 'tab.home')).toBe('Inicio');
  expect(translate('ar-AE', 'tab.orders')).toBe('الطلبات');
  expect(translate('ur', 'settings.currency')).toBe('کرنسی');
  expect(translate('ar', 'tab.send')).toBe('إرسال');
  expect(translate('xx', 'tab.wallet')).toBe('Wallet');
});

test('picking a language updates strings and layout direction', async () => {
  const force = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => undefined);
  jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => undefined);
  const { result } = await renderHook(() => ({ t: useT(), dir: useLayoutDirection() }));
  expect(result.current.dir).toBe('ltr');
  await act(async () => useOnboardingStore.getState().setLanguage('ar'));
  expect(result.current.t('tab.home')).toBe('الرئيسية');
  expect(result.current.dir).toBe('rtl');
  if (Platform.OS !== 'web') expect(force).toHaveBeenCalledWith(true);
  expect(isRtlLanguage('fr')).toBe(false);
});

test('every shipped language covers the whole catalogue; a gap is reported, not thrown', () => {
  for (const c of catalogueCoverage()) expect({ language: c.language, missing: c.missing }).toEqual({ language: c.language, missing: [] });
  const [partial] = catalogueCoverage({ xx: { 'tab.home': 'X' } });
  expect(partial.translated).toBe(1);
  expect(partial.missing).toContain('language.search');
});

test('order codes and plates keep their LTR order inside RTL labels (V-04)', async () => {
  const rtl = await renderHook(() => useLtrRun(), { wrapper: ({ children }: { children: ReactNode }) => <DirectionProvider value="rtl">{children}</DirectionProvider> });
  expect(rtl.result.current('CR-48213')).toBe('\u2066CR-48213\u2069');
  const ltr = await renderHook(() => useLtrRun());
  expect(ltr.result.current('CR-48213')).toBe('CR-48213');
});
