import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, type ReactNode } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { withAlpha, useTheme } from '@/design-system';
import { easings, useReduceMotion } from '@/motion';

export type ShineProps = { children: ReactNode; play?: number; delay?: number; disabled?: boolean; style?: StyleProp<ViewStyle> };

export function Shine({ children, play = 0, delay = 0, disabled, style }: ShineProps) {
  const { colors } = useTheme();
  const reduce = useReduceMotion();
  const sweep = useSharedValue(0);

  useEffect(() => {
    if (disabled || reduce) return;
    sweep.value = 0;
    sweep.value = withDelay(delay, withTiming(1, { duration: 900, easing: easings.standard }));
  }, [delay, disabled, play, reduce, sweep]);

  const band = useAnimatedStyle(() => ({
    opacity: interpolate(sweep.value, [0, 0.1, 0.9, 1], [0, 1, 1, 0]),
    transform: [{ translateX: interpolate(sweep.value, [0, 1], [-140, 140]) }, { rotate: '20deg' }],
  }));

  return (
    <Animated.View style={[{ overflow: 'hidden' }, style]}>
      {children}
      {disabled ? null : (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: -20, bottom: -20, left: '35%', width: 36 }, band]}>
          <LinearGradient colors={[withAlpha(colors.onPrimary, 0), withAlpha(colors.onPrimary, 0.55), withAlpha(colors.onPrimary, 0)]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ flex: 1 }} />
        </Animated.View>
      )}
    </Animated.View>
  );
}
