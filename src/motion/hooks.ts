import { useCallback, useEffect } from 'react';
import {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { useDecorativeMotion } from '@/accessibility/use-a11y';

import { useReduceMotion } from './reduce-motion';
import { durations, easings, pressScale, springs, timing } from './tokens';

export function usePressScale(to: number = pressScale.default) {
  const scale = useSharedValue(1);
  const reduce = useReduceMotion();
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const onPressIn = useCallback(() => {
    if (!reduce) scale.set(withSpring(to, springs.press));
  }, [reduce, scale, to]);
  const onPressOut = useCallback(() => {
    scale.set(withSpring(1, springs.press));
  }, [scale]);
  return { animatedStyle, onPressIn, onPressOut, scale };
}

export function useShake(distance = 8) {
  const x = useSharedValue(0);
  const reduce = useReduceMotion();
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const shake = useCallback(() => {
    if (reduce) return;
    const t = { duration: 55, easing: easings.inOut };
    x.set(
      withSequence(
        withTiming(-distance, t),
        withTiming(distance, t),
        withTiming(-distance * 0.6, t),
        withTiming(distance * 0.6, t),
        withTiming(-distance * 0.25, t),
        withTiming(0, t),
      ),
    );
  }, [distance, reduce, x]);
  return { animatedStyle, shake };
}

export function useCountUp(value: number, { duration = 900, from = 0 }: { duration?: number; from?: number } = {}) {
  const progress = useSharedValue(from);
  const reduce = useReduceMotion();
  useEffect(() => {
    progress.value = reduce ? value : withTiming(value, { duration, easing: easings.decelerate });
  }, [duration, progress, reduce, value]);
  return progress;
}

export function useSpringValue(target: number, preset: keyof typeof springs = 'gentle') {
  const value = useSharedValue(target);
  const reduce = useReduceMotion();
  useEffect(() => {
    value.value = reduce ? withTiming(target, timing('fast')) : withSpring(target, springs[preset]);
  }, [preset, reduce, target, value]);
  return value;
}

export function useTimingValue(target: number, duration: keyof typeof durations = 'base') {
  const value = useSharedValue(target);
  const reduce = useReduceMotion();
  useEffect(() => {
    value.value = withTiming(target, reduce ? timing('instant') : timing(duration));
  }, [duration, reduce, target, value]);
  return value;
}

export function useLoop({ duration = durations.ambient, reverse = false, enabled = true }: { duration?: number; reverse?: boolean; enabled?: boolean } = {}) {
  const t = useSharedValue(0);
  const reduce = useReduceMotion();
  // False under Simple mode even when motion is forced to full.
  const decorative = useDecorativeMotion();
  useEffect(() => {
    if (!enabled || reduce || !decorative) {
      cancelAnimation(t);
      t.set(0);
      return;
    }
    t.set(0);
    t.set(withRepeat(withTiming(1, { duration, easing: easings.linear }), -1, reverse));
    return () => cancelAnimation(t);
  }, [decorative, duration, enabled, reduce, reverse, t]);
  return t;
}

export function usePulse(enabled = true, duration = 1400) {
  return useLoop({ duration, enabled });
}

export type { SharedValue };
