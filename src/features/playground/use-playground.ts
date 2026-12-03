import * as Clipboard from 'expo-clipboard';
import { useMemo, useState } from 'react';

import { CUSTOM_THEME_NAME, customTheme, defaultPreset, toast, useTheme, useThemeFor, useThemePreset, type ColorScheme, type CustomBrand } from '@/design-system';
import { useCustomThemeStore } from '@/store/custom-theme';
import { usePreferencesStore } from '@/store/preferences';

import { contrastReadout, DEFAULT_BRAND, fillCorrection, sameBrand, themeSnippet } from './model';

// Draft brand plus preview-only options; nothing reaches the app theme until `apply`.
export function usePlayground() {
  const app = useTheme();
  const applied = useCustomThemeStore((s) => s.brand);
  const setBrand = useCustomThemeStore((s) => s.setBrand);
  const clearBrand = useCustomThemeStore((s) => s.clear);
  const { preset, setPreset } = useThemePreset();
  const appHighContrast = usePreferencesStore((s) => s.highContrast);
  const [brand, setDraft] = useState<CustomBrand>(() => applied ?? DEFAULT_BRAND);
  const [scheme, setScheme] = useState<ColorScheme>(app.scheme);
  const [highContrast, setHighContrast] = useState(appHighContrast);

  const definition = customTheme(brand);
  const theme = useThemeFor(definition, scheme, { highContrast });
  const readout = useMemo(() => contrastReadout(theme.colors), [theme.colors]);
  const correction = fillCorrection(brand.primary, theme.colors);
  const snippet = useMemo(() => themeSnippet(brand), [brand]);
  const isApplied = preset === CUSTOM_THEME_NAME && sameBrand(applied, brand);

  const update = (patch: Partial<CustomBrand>) => setDraft((b) => ({ ...b, ...patch }));

  const apply = () => {
    setBrand(brand);
    setPreset(CUSTOM_THEME_NAME);
    toast.success('Custom theme applied', 'Every screen now uses your brand.');
  };

  const copy = async () => {
    const ok = await Clipboard.setStringAsync(snippet).catch(() => false);
    if (ok === false) toast.error('Could not copy the code', 'Select the code and copy it by hand.');
    else toast.success('Code copied', 'Paste it into src/design-system/presets.ts.');
  };

  const reset = () => {
    setDraft(DEFAULT_BRAND);
    setScheme(app.scheme);
    setHighContrast(appHighContrast);
    toast.info('Playground reset');
  };

  const remove = () => {
    clearBrand();
    if (preset === CUSTOM_THEME_NAME) setPreset(defaultPreset);
    toast.info('Custom theme removed', 'The Courio preset is back.');
  };

  return { brand, update, scheme, setScheme, highContrast, setHighContrast, theme, readout, correction, snippet, apply, copy, reset, remove, isApplied, hasCustom: !!applied };
}
