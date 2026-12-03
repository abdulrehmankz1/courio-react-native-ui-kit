import type { LabelPreference } from './color';
import { createTheme, neutrals, type BrandInput, type NeutralTone, type ThemeDefinition } from './create-theme';

// The brand inputs a developer picks in the theme playground; the provider derives the full theme from them.
export type CustomBrand = {
  primary: string;
  primaryLabel: LabelPreference;
  neutral: NeutralTone;
  radiusScale: number;
};

export const CUSTOM_THEME_NAME = 'custom';

// Guards a brand read from storage or a link before it reaches the root ThemeProvider.
export const isValidBrand = (value: unknown): value is CustomBrand => {
  const b = value as Partial<CustomBrand> | null;
  return (
    typeof b === 'object' &&
    b !== null &&
    typeof b.primary === 'string' &&
    /^#[0-9a-f]{6}$/i.test(b.primary) &&
    (b.primaryLabel === 'auto' || b.primaryLabel === 'light' || b.primaryLabel === 'dark') &&
    typeof b.neutral === 'string' &&
    Object.hasOwn(neutrals, b.neutral) &&
    typeof b.radiusScale === 'number' &&
    Number.isFinite(b.radiusScale)
  );
};

export function customBrandInput(brand: CustomBrand, name = CUSTOM_THEME_NAME, label = 'Custom'): BrandInput {
  return { name, label, primary: brand.primary, primaryLabel: brand.primaryLabel, neutral: brand.neutral, radiusScale: brand.radiusScale };
}

const cache = new Map<string, ThemeDefinition>();

// Memoised per input, so the provider and previews share one definition object per brand.
export function customTheme(brand: CustomBrand): ThemeDefinition {
  const key = `${brand.primary}|${brand.primaryLabel}|${brand.neutral}|${brand.radiusScale}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const definition = createTheme(customBrandInput(brand));
  if (cache.size > 64) cache.clear();
  cache.set(key, definition);
  return definition;
}
