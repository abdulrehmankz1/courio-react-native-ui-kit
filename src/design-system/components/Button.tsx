import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { withAlpha } from '../color';
import { isAndroid } from '../platform';
import { useTheme } from '../theme';
import type { ThemeColors } from '../create-theme';
import { layout, opacity } from '../tokens';
import { IconLabel } from './IconLabel';
import { PRESS_GUARD_MS, PressableScale } from './PressableScale';
import { Skeleton } from './Skeleton';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'social';
export type ButtonSize = 'sm' | 'md' | 'lg';

// CTA rule (docs/THEMING.md): one solid brand action per screen; actions inside cards are tonal. Set inline to 'primary' to revert.
export const CTA_EMPHASIS = { screen: 'primary', inline: 'secondary', support: 'outline', destructive: 'danger' } as const satisfies Record<string, ButtonVariant>;

export type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  leading?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  // Renders the visual only, for a CTA inside a surface that is itself pressable (no nested buttons).
  inert?: boolean;
};

type Scheme = { bg: string; fg: keyof ThemeColors; border?: string; ripple: string; overlay?: string };

function schemeFor(variant: ButtonVariant, c: ThemeColors): Scheme {
  switch (variant) {
    case 'secondary':
      return { bg: c.primarySoft, fg: 'primaryText', ripple: c.ripple };
    case 'outline':
      return { bg: c.surface, fg: 'text', border: c.lineStrong, ripple: c.ripple };
    case 'ghost':
      return { bg: 'transparent', fg: 'primaryText', ripple: c.ripple };
    case 'danger':
      return { bg: c.dangerFill, fg: 'onDanger', ripple: c.rippleOnPrimary, overlay: withAlpha(c.shadow, 0.2) };
    case 'social':
      return { bg: c.surface, fg: 'text', border: c.line, ripple: c.ripple };
    default:
      return { bg: c.primaryFill, fg: 'onPrimary', ripple: c.rippleOnPrimary, overlay: withAlpha(c.shadow, 0.2) };
  }
}

// Neutral disabled treatment: a text-tinted wash (never a faded brand fill) with the subtle label, legible on any surface.
export function disabledColors(c: ThemeColors, isDark: boolean) {
  return { bg: withAlpha(c.text, isDark ? 0.12 : 0.07), fg: c.textSubtle };
}

// Labels wrap to two lines, then shrink to 85% on native, instead of truncating.
export const BUTTON_LABEL_LINES = 2;
export const BUTTON_MIN_FONT_SCALE = 0.85;

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  leftIcon,
  rightIcon,
  leading,
  loading,
  disabled,
  fullWidth = true,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
  inert,
}: ButtonProps) {
  const theme = useTheme();
  const neutralOff = !!disabled && !loading && variant !== 'ghost';
  const base = schemeFor(variant, theme.colors);
  const off = disabledColors(theme.colors, theme.isDark);
  const s: Scheme = neutralOff ? { bg: off.bg, fg: 'textSubtle', ripple: base.ripple } : base;
  const fg = theme.colors[s.fg] as string;
  const height = theme.layout.buttonHeight[size];
  const inactive = disabled || loading;
  const surface: ViewStyle = {
    minHeight: Math.max(height, theme.layout.minTouch),
    minWidth: Math.max(height, theme.layout.minTouch),
    paddingHorizontal: size === 'sm' ? theme.spacing.lg : theme.spacing.xl,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.pill,
    backgroundColor: s.bg,
    borderWidth: s.border ? layout.borderWidth : 0,
    borderColor: s.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: isAndroid ? 'hidden' : 'visible',
    ...(variant === 'primary' && !neutralOff ? theme.shadow('sm') : {}),
  };
  const outer: StyleProp<ViewStyle> = [{ alignSelf: fullWidth ? 'stretch' : 'flex-start', opacity: disabled && !neutralOff ? opacity.disabled : 1 }, style];
  const body = (
    <>
      <View accessibilityElementsHidden={!!loading} importantForAccessibility={loading ? 'no-hide-descendants' : 'auto'} style={{ opacity: loading ? 0 : 1, maxWidth: '100%' }}>
        <IconLabel
          label={label}
          icon={leftIcon}
          trailingIcon={rightIcon}
          leading={leading}
          variant={size === 'sm' ? 'buttonSmall' : 'button'}
          tint={fg}
          numberOfLines={BUTTON_LABEL_LINES}
          minimumFontScale={BUTTON_MIN_FONT_SCALE}
          justify="center"
          labelStyle={{ textAlign: 'center' }}
        />
      </View>
      {loading ? (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]} pointerEvents="none">
          <ActivityIndicator color={fg} />
        </View>
      ) : null}
    </>
  );
  if (inert) {
    return (
      <View testID={testID} style={outer} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
        <View style={surface}>{body}</View>
      </View>
    );
  }
  return (
    <PressableScale
      testID={testID}
      onPress={onPress}
      disabled={inactive}
      pressGuardMs={PRESS_GUARD_MS}
      ripple={s.ripple}
      overlayColor={s.overlay}
      haptic={variant === 'primary' || variant === 'danger' ? 'medium' : 'light'}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={outer}
      contentStyle={surface}
    >
      {body}
    </PressableScale>
  );
}

// Loading twin of Button: same height per size and pill shape.
export function ButtonSkeleton({ size = 'lg', width = '100%' }: { size?: 'sm' | 'md' | 'lg'; width?: DimensionValue }) {
  const { layout } = useTheme();
  return <Skeleton width={width} height={Math.max(layout.buttonHeight[size], layout.minTouch)} radius="pill" />;
}
