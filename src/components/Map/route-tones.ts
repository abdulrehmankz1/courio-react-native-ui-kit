import { ensureContrast, mix, type ThemeColors } from '@/design-system';
import { cityMapThemes } from '@/illustrations';

export type RouteTones = { casing: string; base: string; progress: string };

const MIN_CONTRAST = 3;

// Map colours the route sits on: land, blocks and both road widths.
export function mapBackgrounds(isDark: boolean): string[] {
  const t = cityMapThemes[isDark ? 'dark' : 'light'];
  return [t.land, t.block, t.blockTop, t.road, t.main];
}

// Light brand-tinted track inside a casing that holds 3:1 on the map; the covered part is the strong brand line.
export function routeTones(colors: ThemeColors, isDark: boolean): RouteTones {
  const bgs = mapBackgrounds(isDark);
  return {
    casing: ensureContrast(mix(colors.textSubtle, colors.primary, 0.3), bgs, MIN_CONTRAST),
    base: mix(colors.primary, colors.surface, isDark ? 0.58 : 0.68),
    progress: ensureContrast(colors.primaryStrong, bgs, MIN_CONTRAST),
  };
}
