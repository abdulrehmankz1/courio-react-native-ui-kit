import type { Ref } from 'react';
import { Text as RNText, type HostInstance, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { isolateLtr, useIsRTL } from '../direction';
import { textPlatformStyle } from '../text-metrics';
import { useTheme } from '../theme';
import type { ThemeColors } from '../create-theme';
import { boldWeight, fontFamily, typography, type FontWeightToken, type TypographyVariant } from '../tokens';

export type TextColor = keyof Pick<
  ThemeColors,
  | 'text'
  | 'textMuted'
  | 'textSubtle'
  | 'textInverse'
  | 'primary'
  | 'primaryDeep'
  | 'primaryText'
  | 'onPrimary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'successText'
  | 'warningText'
  | 'dangerText'
  | 'infoText'
  | 'onIsland'
  | 'onIslandMuted'
>;

export type TextProps = RNTextProps & {
  // Host node, e.g. to move screen-reader focus to a heading.
  ref?: Ref<HostInstance>;
  variant?: TypographyVariant;
  color?: TextColor;
  weight?: FontWeightToken;
  align?: TextStyle['textAlign'];
  tabular?: boolean;
  uppercase?: boolean;
  // Keeps card and phone numbers, plates and codes in left-to-right order inside a mirrored layout.
  ltr?: boolean;
};

// Brand and status keys resolve to their AA text companions, so `color="primary"` is always readable.
const TEXT_ALIAS: Partial<Record<TextColor, TextColor>> = {
  primary: 'primaryText',
  primaryDeep: 'primaryText',
  success: 'successText',
  warning: 'warningText',
  danger: 'dangerText',
  info: 'infoText',
};

export const resolveTextColor = (colors: ThemeColors, color: TextColor) => colors[TEXT_ALIAS[color] ?? color];

export function useTextStyle(variant: TypographyVariant = 'body', weight?: FontWeightToken): TextStyle {
  const { textScale, boldText } = useTheme();
  const rtl = useIsRTL();
  const t = typography[variant];
  const w = weight ?? t.weight;
  return {
    fontFamily: fontFamily[boldText ? boldWeight[w] : w],
    fontSize: t.fontSize * textScale,
    lineHeight: Math.round(t.lineHeight * textScale),
    // Tracking splits joined Arabic-script letters, so RTL languages set none.
    letterSpacing: rtl ? 0 : t.letterSpacing,
    ...textPlatformStyle,
  };
}

export function Text({
  variant = 'body',
  color = 'text',
  weight,
  align,
  tabular,
  uppercase,
  ltr,
  style,
  children,
  ...rest
}: TextProps) {
  const theme = useTheme();
  const isolate = useIsRTL() && ltr;
  const base = useTextStyle(variant, weight);
  const isHeading = variant === 'display' || variant === 'largeTitle' || variant.startsWith('title');
  return (
    <RNText
      accessibilityRole={isHeading ? 'header' : undefined}
      maxFontSizeMultiplier={theme.maxFontScale}
      {...rest}
      style={[
        base,
        { color: resolveTextColor(theme.colors, color), textAlign: align },
        tabular && { fontVariant: ['tabular-nums'] },
        uppercase && { textTransform: 'uppercase' },
        isolate && { writingDirection: 'ltr' },
        style,
      ]}
    >
      {isolate && (typeof children === 'string' || typeof children === 'number') ? isolateLtr(children) : children}
    </RNText>
  );
}
