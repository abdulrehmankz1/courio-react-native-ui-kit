import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { feedback } from '@/audio';
import { useTheme } from '@/design-system';
import { durations, easings, springs, useReduceMotion } from '@/motion';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK_LENGTH = 64;

export type SuccessBadgeProps = { size?: number; tone?: 'success' | 'primary' };

export function SuccessBadge({ size = 112, tone = 'success' }: SuccessBadgeProps) {
  const { colors } = useTheme();
  const reduce = useReduceMotion();
  const scale = useSharedValue(reduce ? 1 : 0.4);
  const check = useSharedValue(reduce ? 1 : 0);
  const ring = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    feedback.success();
    if (reduce) return;
    scale.value = withSpring(1, springs.bouncy);
    check.value = withDelay(220, withTiming(1, { duration: durations.slower, easing: easings.emphasized }));
    ring.value = withDelay(160, withSequence(withTiming(0.01, { duration: 0 }), withTiming(1, { duration: 900, easing: easings.decelerate })));
  }, [check, reduce, ring, scale]);
  const badge = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: Math.min(1, scale.value * 1.6) }));
  const halo = useAnimatedStyle(() => ({ opacity: reduce ? 0 : 0.35 * (1 - ring.value), transform: [{ scale: 1 + ring.value * 0.55 }] }));
  const checkProps = useAnimatedProps(() => ({ strokeDashoffset: CHECK_LENGTH * (1 - check.value) }));
  const fill = tone === 'success' ? colors.success : colors.primaryFill;
  return (
    <View accessibilityRole="image" accessibilityLabel="Success" style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: fill }, halo]} />
      <Animated.View style={badge}>
        <Svg width={size} height={size} viewBox="0 0 112 112">
          <Circle cx={56} cy={56} r={50} fill={fill} />
          <AnimatedPath
            d="M36 58 L50 72 L77 42"
            stroke={colors.onPrimary}
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={CHECK_LENGTH}
            animatedProps={checkProps}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}
