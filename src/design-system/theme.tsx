import * as SystemUI from 'expo-system-ui';
import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { paletteFromBrand, type Palette } from '@/illustrations/palette';
import { useCustomThemeStore } from '@/store/custom-theme';
import { usePreferencesStore } from '@/store/preferences';

import { withContrast, type ThemeColors, type ThemeDefinition } from './create-theme';
import { CUSTOM_THEME_NAME, customTheme } from './custom-theme';
import { defaultPreset, themePresets } from './presets';
import { layout, makeShadow, radius, spacing, typography, zIndex, type ColorScheme, type RadiusToken, type ShadowToken } from './tokens';

export type Theme = {
  name: string;
  scheme: ColorScheme;
  isDark: boolean;
  colors: ThemeColors;
  illustration: Palette;
  spacing: typeof spacing;
  radius: Readonly<Record<RadiusToken, number>>;
  typography: typeof typography;
  layout: ThemeLayout;
  zIndex: typeof zIndex;
  shadow: (level: ShadowToken) => ReturnType<typeof makeShadow>;
  maxFontScale: number;
  textScale: number;
  boldText: boolean;
  highContrast: boolean;
  largerTargets: boolean;
};

export type ThemeLayout = Omit<typeof layout, 'minTouch' | 'buttonHeight' | 'hitSlop'> & {
  minTouch: number;
  buttonHeight: { sm: number; md: number; lg: number };
  hitSlop: { top: number; bottom: number; left: number; right: number };
};

export type ThemeAccessibility = { boldText?: boolean; highContrast?: boolean; largerTargets?: boolean };

// Larger targets: every touch target reaches 56pt and small buttons grow to match.
export const LARGE_TARGET = 56;

function layoutFor(largerTargets: boolean): ThemeLayout {
  if (!largerTargets) return layout;
  const slop = (LARGE_TARGET - layout.minTouch) / 2 + layout.hitSlop.top;
  return {
    ...layout,
    minTouch: LARGE_TARGET,
    buttonHeight: { sm: LARGE_TARGET - 8, md: LARGE_TARGET, lg: LARGE_TARGET },
    hitSlop: { top: slop, bottom: slop, left: slop, right: slop },
  };
}

type TextSize = 'default' | 'large' | 'xlarge';
const textScaleCap = { default: 1.6, large: 1.8, xlarge: 2 } as const;
const textScaleFactor = { default: 1, large: 1.12, xlarge: 1.25 } as const;

// Corner tokens for a theme's radius scale; `none` and `pill` keep their meaning.
export function scaledRadius(scale = 1): Readonly<Record<RadiusToken, number>> {
  if (scale === 1) return radius;
  return { ...radius, xs: Math.round(radius.xs * scale), sm: Math.round(radius.sm * scale), md: Math.round(radius.md * scale), lg: Math.round(radius.lg * scale), xl: Math.round(radius.xl * scale) };
}

export function buildTheme(definition: ThemeDefinition, scheme: ColorScheme, textSize: TextSize = 'default', a11y: ThemeAccessibility = {}): Theme {
  const highContrast = !!a11y.highContrast;
  const colors = withContrast(definition, highContrast ? 'high' : 'standard')[scheme];
  return {
    name: definition.name,
    scheme,
    isDark: scheme === 'dark',
    colors,
    illustration: paletteFromBrand({ primary: colors.primary, primaryDeep: colors.primaryDeep, primarySoft: colors.peach }, scheme),
    spacing,
    radius: scaledRadius(definition.radiusScale),
    typography,
    layout: layoutFor(!!a11y.largerTargets),
    zIndex,
    shadow: (level) => makeShadow(level, colors.shadow),
    maxFontScale: textScaleCap[textSize],
    textScale: textScaleFactor[textSize],
    boldText: !!a11y.boldText,
    highContrast,
    largerTargets: !!a11y.largerTargets,
  };
}

function useThemeAccessibility(): ThemeAccessibility {
  return usePreferencesStore(useShallow((s) => ({ boldText: s.boldText, highContrast: s.highContrast, largerTargets: s.largerTargets })));
}

const ThemeContext = createContext<Theme>(buildTheme(themePresets[defaultPreset], 'light'));
const RegistryContext = createContext<Record<string, ThemeDefinition>>(themePresets);

type ThemeProviderProps = {
  children: ReactNode;
  themes?: Record<string, ThemeDefinition>;
  scheme?: ColorScheme;
};

// The given presets plus the playground's applied custom theme, when there is one.
function useRegistry(themes: Record<string, ThemeDefinition>) {
  const brand = useCustomThemeStore((s) => s.brand);
  return useMemo(() => {
    if (!brand) return themes;
    try {
      return { ...themes, [CUSTOM_THEME_NAME]: customTheme(brand) };
    } catch {
      return themes;
    }
  }, [brand, themes]);
}

export function ThemeProvider({ children, themes: presets = themePresets, scheme: forcedScheme }: ThemeProviderProps) {
  const themes = useRegistry(presets);
  const system = useColorScheme();
  const preference = usePreferencesStore((s) => s.theme);
  const presetName = usePreferencesStore((s) => s.preset);
  const textSize = usePreferencesStore((s) => s.textSize);
  const a11y = useThemeAccessibility();
  const scheme: ColorScheme = forcedScheme ?? (preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference);
  const definition = themes[presetName] ?? themes[defaultPreset] ?? themePresets[defaultPreset];
  const theme = useMemo(() => buildTheme(definition, scheme, textSize, a11y), [definition, scheme, textSize, a11y]);

  useEffect(() => {
    if (!forcedScheme) SystemUI.setBackgroundColorAsync(theme.colors.canvas).catch(() => undefined);
  }, [forcedScheme, theme.colors.canvas]);

  return (
    <RegistryContext.Provider value={themes}>
      <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
    </RegistryContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);

// The current preset resolved for a fixed scheme, e.g. to read dark-mode tokens from a light screen.
export function useThemeScope(scheme: ColorScheme): Theme {
  const registry = useContext(RegistryContext);
  const presetName = usePreferencesStore((s) => s.preset);
  const definition = registry[presetName] ?? registry[defaultPreset] ?? themePresets[defaultPreset];
  return useThemeFor(definition, scheme);
}

// Any definition resolved with the user's text size and accessibility settings (`highContrast` can be overridden).
export function useThemeFor(definition: ThemeDefinition, scheme: ColorScheme, override: ThemeAccessibility = {}): Theme {
  const textSize = usePreferencesStore((s) => s.textSize);
  const a11y = useThemeAccessibility();
  const highContrast = override.highContrast ?? a11y.highContrast;
  return useMemo(() => buildTheme(definition, scheme, textSize, { ...a11y, highContrast }), [definition, scheme, textSize, a11y, highContrast]);
}

// Renders a subtree with an explicit theme (e.g. a draft in the theme playground) without touching the app theme.
export function ThemePreview({ theme, children }: { theme: Theme; children: ReactNode }) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

// Renders a subtree in a fixed scheme (e.g. the always-dark rider cockpit) with the same preset registry.
export function ThemeScope({ scheme, children }: { scheme: ColorScheme; children: ReactNode }) {
  const registry = useContext(RegistryContext);
  return (
    <ThemeProvider scheme={scheme} themes={registry}>
      {children}
    </ThemeProvider>
  );
}

export function useThemePreference() {
  const preference = usePreferencesStore((s) => s.theme);
  const setPreference = usePreferencesStore((s) => s.setTheme);
  const { scheme } = useTheme();
  return { preference, setPreference, scheme };
}

export function useThemePreset() {
  const registry = useContext(RegistryContext);
  const preset = usePreferencesStore((s) => s.preset);
  const setPreset = usePreferencesStore((s) => s.setPreset);
  const presets = Object.values(registry);
  return { preset: registry[preset] ? preset : defaultPreset, setPreset, presets };
}

export const useIllustrationPalette = () => useContext(ThemeContext).illustration;
