import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { useTheme } from '@/design-system';
import { useLoop, useTimingValue } from '@/motion';

export type RippleRingsProps = { size: number; active?: boolean; rings?: number; spread?: number; children?: ReactNode; duration?: number };

function Ring({ t, index, count, size, spread, visible }: { t: SharedValue<number>; index: number; count: number; size: number; spread: number; visible: SharedValue<number> }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const phase = (t.value + index / count) % 1;
    return {
      opacity: interpolate(phase, [0, 0.15, 1], [0, 0.32, 0]) * visible.value,
      transform: [{ scale: interpolate(phase, [0, 1], [1, spread]) }],
    };
  });
  // audit-tokens-ignore: decorative ripple, nothing sits on it
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: size / 2, backgroundColor: colors.primary }, style]} />;
}

export function RippleRings({ size, active = true, rings = 3, spread = 1.9, children, duration = 2400 }: RippleRingsProps) {
  const t = useLoop({ duration, enabled: active });
  const visible = useTimingValue(active ? 1 : 0, 'slow');
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {Array.from({ length: rings }, (_, i) => (
        <Ring key={i} t={t} index={i} count={rings} size={size} spread={spread} visible={visible} />
      ))}
      {children}
    </View>
  );
}
