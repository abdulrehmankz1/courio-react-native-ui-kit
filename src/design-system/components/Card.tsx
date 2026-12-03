import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { isAndroid } from '../platform';
import { useTheme } from '../theme';
import { layout, spacing, type RadiusToken, type SpacingToken } from '../tokens';
import { PRESS_GUARD_MS, PressableScale } from './PressableScale';

export type CardVariant = 'elevated' | 'outlined' | 'filled' | 'peach' | 'primary' | 'ink' | 'success';

export type CardProps = {
  children: ReactNode;
  variant?: CardVariant;
  padding?: SpacingToken;
  radius?: RadiusToken;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, variant = 'elevated', padding = 'lg', radius = 'lg', onPress, accessibilityLabel, style }: CardProps) {
  const theme = useTheme();
  const c = theme.colors;
  const bg = { elevated: c.surface, outlined: c.surface, filled: c.sunken, peach: c.peach, primary: c.primaryFill, ink: c.island, success: c.successSoft }[variant];
  const surface: ViewStyle = {
    backgroundColor: bg,
    borderRadius: theme.radius[radius],
    padding: spacing[padding],
    borderWidth: variant === 'outlined' || (variant === 'elevated' && theme.isDark) ? layout.borderWidth : 0,
    borderColor: c.line,
    overflow: isAndroid ? 'hidden' : 'visible',
    ...(variant === 'elevated' && !theme.isDark ? theme.shadow('md') : {}),
  };
  if (!onPress) return <View style={[surface, style]}>{children}</View>;
  return (
    <PressableScale onPress={onPress} accessibilityLabel={accessibilityLabel} scaleTo={0.98} pressGuardMs={PRESS_GUARD_MS} style={style} contentStyle={surface}>
      {children}
    </PressableScale>
  );
}
