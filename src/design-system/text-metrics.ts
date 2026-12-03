import { Platform, useWindowDimensions, type TextStyle } from 'react-native';

import { useTheme } from './theme';
import { boldWeight, layout, typography, type FontWeightToken, type SpacingToken, type TypographyVariant } from './tokens';

// Vertical metrics of Plus Jakarta Sans (hhea = OS/2 typo, identical for 400–800; read from the shipped TTFs).
export const FONT_METRICS = { unitsPerEm: 1000, ascender: 1038, descender: -222, xHeight: 540, capHeight: 745 } as const;

// iOS, Android (includeFontPadding off) and web centre the ascender–descender box in the line box.
export const OPTICAL_ICON_OFFSET_EM = ((FONT_METRICS.ascender + FONT_METRICS.descender) / 2 - FONT_METRICS.xHeight / 2) / FONT_METRICS.unitsPerEm;

// Android-only text props that make glyph boxes match iOS/web (the font's win metrics add ~30% padding otherwise).
export const textPlatformStyle: TextStyle = Platform.OS === 'android' ? { includeFontPadding: false, textAlignVertical: 'center' } : {};

export const variantIcon: Record<TypographyVariant, { size: number; gap: SpacingToken }> = {
  display: { size: 32, gap: 'md' },
  largeTitle: { size: 28, gap: 'md' },
  title1: { size: 26, gap: 'sm' },
  title2: { size: 24, gap: 'sm' },
  title3: { size: 22, gap: 'sm' },
  headline: { size: layout.iconSize.md, gap: 'sm' },
  body: { size: layout.iconSize.md, gap: 'sm' },
  bodyStrong: { size: layout.iconSize.md, gap: 'sm' },
  callout: { size: 18, gap: 'sm' },
  subhead: { size: layout.iconSize.sm, gap: 'xs' },
  footnote: { size: layout.iconSize.xs, gap: 'xs' },
  caption: { size: 12, gap: 'xs' },
  overline: { size: 12, gap: 'xs' },
  button: { size: layout.iconSize.md, gap: 'sm' },
  buttonSmall: { size: layout.iconSize.sm, gap: 'xs' },
  numeric: { size: 28, gap: 'sm' },
};

const strokeForWeight: Record<FontWeightToken, number> = { regular: 1.75, medium: 2, semibold: 2.1, bold: 2.3, extrabold: 2.5 };

// Icons follow OS text scaling, but less steeply than glyphs so large text keeps a calm rhythm.
const MAX_ICON_SCALE = 1.35;

export type TextMetrics = { fontSize: number; lineHeight: number; lineBox: number; iconSize: number; strokeWidth: number; iconOffset: number; gap: SpacingToken; scale: number };

export function textMetrics(variant: TypographyVariant, { weight, textScale = 1, fontScale = 1, maxFontScale = 2 }: { weight?: FontWeightToken; textScale?: number; fontScale?: number; maxFontScale?: number } = {}): TextMetrics {
  const t = typography[variant];
  const osScale = Math.min(fontScale, maxFontScale);
  const fontSize = t.fontSize * textScale;
  const lineHeight = Math.round(t.lineHeight * textScale);
  return {
    fontSize,
    lineHeight,
    lineBox: Math.round(lineHeight * osScale),
    iconSize: Math.round(variantIcon[variant].size * Math.min(textScale * osScale, MAX_ICON_SCALE)),
    strokeWidth: strokeForWeight[weight ?? t.weight],
    iconOffset: Math.round(OPTICAL_ICON_OFFSET_EM * fontSize * osScale * 2) / 2,
    gap: variantIcon[variant].gap,
    scale: osScale,
  };
}

export function useTextMetrics(variant: TypographyVariant, weight?: FontWeightToken): TextMetrics {
  const { textScale, maxFontScale, boldText } = useTheme();
  const { fontScale } = useWindowDimensions();
  const w = weight ?? typography[variant].weight;
  return textMetrics(variant, { weight: boldText ? boldWeight[w] : w, textScale, fontScale, maxFontScale });
}

// Label props that never break a word: one word shrinks onto one line, phrases wrap at spaces.
export const wordFit = (label: string, lines = 2) =>
  /\s/.test(label.trim()) ? { numberOfLines: lines } : { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.7 };
