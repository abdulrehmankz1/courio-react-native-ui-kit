import { createTheme, type ThemeDefinition } from './create-theme';

export const courio = createTheme({
  name: 'courio',
  label: 'Courio',
  primary: '#FF6A1A',
  primaryLabel: 'dark',
  primaryDeep: '#E8550A',
  soft: '#FFE7D6',
  softer: '#FFF4EC',
  softDark: '#2A1A10',
  neutral: 'warm',
});

export const ocean = createTheme({
  name: 'ocean',
  label: 'Ocean',
  primary: '#1F6BFF',
  primaryDark: '#4D8BFF',
  neutral: 'cool',
  status: { info: '#0EA5E9' },
});

export const forest = createTheme({
  name: 'forest',
  label: 'Forest',
  primary: '#13795B',
  primaryDark: '#2FAE84',
  neutral: 'neutral',
  status: { success: '#2E9E5B' },
});

export const mono = createTheme({
  name: 'mono',
  label: 'Mono',
  primary: '#141414',
  primaryDeep: '#000000',
  primaryDark: '#F3F3F2',
  soft: '#EDEDEB',
  softer: '#F7F7F6',
  softDark: '#1F1F1F',
  neutral: 'neutral',
});

export const themePresets = { courio, ocean, forest, mono } as const satisfies Record<string, ThemeDefinition>;

export type ThemePresetName = keyof typeof themePresets;

export const defaultPreset: ThemePresetName = 'courio';
