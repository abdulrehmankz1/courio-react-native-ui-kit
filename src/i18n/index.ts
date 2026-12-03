import { useCallback, useEffect } from 'react';
import { I18nManager, Platform } from 'react-native';

import { useOnboardingStore } from '@/store';

import { en, RTL_LANGUAGES, TABLES, type StringKey } from './strings';

export { catalogueCoverage, type Coverage, type StringKey } from './strings';

export type LayoutDirection = 'ltr' | 'rtl';

export const isRtlLanguage = (code: string) => RTL_LANGUAGES.has(code.split('-')[0]);

export const translate = (code: string, key: StringKey) => TABLES[code.split('-')[0]]?.[key] ?? en[key];

export function useT() {
  const code = useOnboardingStore((s) => s.languageCode);
  return useCallback((key: StringKey) => translate(code, key), [code]);
}

// Expo Go resets I18nManager on launch, so the root view's `direction` style mirrors layout live; native builds also persist the flag.
export function useLayoutDirection(): LayoutDirection {
  const code = useOnboardingStore((s) => s.languageCode);
  const direction: LayoutDirection = isRtlLanguage(code) ? 'rtl' : 'ltr';
  useEffect(() => {
    const rtl = direction === 'rtl';
    if (Platform.OS === 'web') {
      if (typeof document !== 'undefined') document.documentElement.dir = direction;
      return;
    }
    if (I18nManager.isRTL === rtl) return;
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
  }, [direction]);
  return direction;
}
