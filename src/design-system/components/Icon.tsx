import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, type LucideIcon } from 'lucide-react-native';

import { useIsRTL } from '../direction';
import { isWeb } from '../platform';
import { useTheme } from '../theme';
import type { ThemeColors } from '../create-theme';
import { layout } from '../tokens';

export type IconSize = keyof typeof layout.iconSize | number;

export type IconProps = {
  icon: LucideIcon;
  size?: IconSize;
  color?: keyof ThemeColors;
  tint?: string;
  // Fills the glyph (e.g. a solid star); a token key, resolved like `color`.
  fill?: keyof ThemeColors;
  strokeWidth?: number;
};

// Brand and status keys resolve to companions that keep ≥ 3:1 against surfaces.
const ICON_ALIAS: Partial<Record<keyof ThemeColors, keyof ThemeColors>> = {
  primary: 'primaryStrong',
  success: 'successText',
  warning: 'warningText',
  danger: 'dangerText',
  info: 'infoText',
};

export const resolveIconColor = (colors: ThemeColors, color: keyof ThemeColors) => colors[ICON_ALIAS[color] ?? color];

// Glyphs that point along the reading direction and mirror in right-to-left layouts.
const DIRECTIONAL = new Set<LucideIcon>([ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight]);

export const resolveIconSize = (size: IconSize) => (typeof size === 'number' ? size : layout.iconSize[size]);

export function Icon({ icon: Glyph, size = 'md', color = 'text', tint, fill, strokeWidth = 2 }: IconProps) {
  const { colors } = useTheme();
  const mirror = useIsRTL() && DIRECTIONAL.has(Glyph);
  const value = resolveIconColor(colors, color);
  const fillValue = fill ? resolveIconColor(colors, fill) : undefined;
  return (
    <Glyph
      size={resolveIconSize(size)}
      color={tint ?? (typeof value === 'string' ? value : colors.text)}
      strokeWidth={strokeWidth}
      style={mirror ? { transform: [{ scaleX: -1 }] } : undefined}
      fill={typeof fillValue === 'string' ? fillValue : 'none'}
      {...(isWeb ? { 'aria-hidden': true } : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const })}
    />
  );
}
