import { useEffect } from 'react';
import Animated, { interpolate, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/design-system';
import { easings, useReduceMotion } from '@/motion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK = 'M30 51L43 64L70 37';
const CHECK_LEN = 57;

export type DrawnCheckProps = { size?: number; delay?: number; duration?: number };

export function DrawnCheck({ size = 88, delay = 0, duration = 900 }: DrawnCheckProps) {
  const { colors } = useTheme();
  const reduce = useReduceMotion();
  const t = useSharedValue(reduce ? 1 : 0);
  const r = 44;
  const c = 2 * Math.PI * r;

  useEffect(() => {
    if (!reduce) t.value = withDelay(delay, withTiming(1, { duration, easing: easings.emphasized }));
  }, [delay, duration, reduce, t]);

  const ring = useAnimatedProps(() => ({ strokeDashoffset: c * (1 - interpolate(t.value, [0, 0.55], [0, 1], 'clamp')) }));
  const fill = useAnimatedProps(() => ({ opacity: interpolate(t.value, [0.35, 0.6], [0, 1], 'clamp') }));
  const tick = useAnimatedProps(() => ({ strokeDashoffset: CHECK_LEN * (1 - interpolate(t.value, [0.5, 1], [0, 1], 'clamp')) }));
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(t.value, [0, 0.55, 0.75, 1], [0.7, 1, 1.08, 1]) }] }));

  return (
    <Animated.View style={pop} accessible accessibilityRole="image" accessibilityLabel="Delivered">
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <AnimatedCircle cx={50} cy={50} r={r} fill={colors.success} animatedProps={fill} />
        <AnimatedCircle cx={50} cy={50} r={r} stroke={colors.success} strokeWidth={6} fill="none" strokeDasharray={[c, c]} strokeLinecap="round" transform="rotate(-90 50 50)" animatedProps={ring} />
        <AnimatedPath d={CHECK} stroke={colors.onPrimary} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={[CHECK_LEN, CHECK_LEN]} animatedProps={tick} />
      </Svg>
    </Animated.View>
  );
}
