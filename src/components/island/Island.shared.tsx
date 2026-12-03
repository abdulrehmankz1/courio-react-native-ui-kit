import { useEffect, useState } from 'react';
import { useAnimatedStyle, useSharedValue, withSpring, withTiming, interpolate, type WithSpringConfig } from 'react-native-reanimated';

import { haptic, timing, useReduceMotion } from '@/motion';

import type { IslandProps } from './types';

export function useIslandState({ isExpanded, defaultExpanded = false, onExpandedChange }: Pick<IslandProps, 'isExpanded' | 'defaultExpanded' | 'onExpandedChange'>) {
  const [inner, setInner] = useState(defaultExpanded);
  const expanded = isExpanded ?? inner;
  const toggle = () => {
    const next = !expanded;
    haptic(next ? 'medium' : 'light');
    if (isExpanded === undefined) setInner(next);
    onExpandedChange?.(next);
  };
  return { expanded, toggle };
}

type MorphConfig = {
  expanded: boolean;
  visible: boolean;
  spring: WithSpringConfig;
  compact: { width: number; height: number; radius: number };
  open: { width: number; height: number; radius: number };
  hiddenWidth: number;
};

export function useIslandMorph({ expanded, visible, spring, compact, open, hiddenWidth }: MorphConfig) {
  const reduce = useReduceMotion();
  const t = useSharedValue(expanded ? 1 : 0);
  const v = useSharedValue(0);

  useEffect(() => {
    t.value = reduce ? withTiming(expanded ? 1 : 0, timing('fast')) : withSpring(expanded ? 1 : 0, spring);
  }, [expanded, reduce, spring, t]);

  useEffect(() => {
    v.value = reduce ? withTiming(visible ? 1 : 0, timing('fast')) : withSpring(visible ? 1 : 0, spring);
  }, [reduce, spring, v, visible]);

  const shell = useAnimatedStyle(() => {
    const w = interpolate(t.value, [0, 1], [compact.width, open.width]);
    return {
      width: interpolate(v.value, [0, 1], [hiddenWidth, w]),
      height: interpolate(t.value, [0, 1], [compact.height, open.height]),
      borderRadius: interpolate(t.value, [0, 1], [compact.radius, open.radius]),
      opacity: interpolate(v.value, [0, 0.4], [0, 1], 'clamp'),
    };
  });
  const compactContent = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.25], [1, 0], 'clamp') * interpolate(v.value, [0.6, 1], [0, 1], 'clamp'),
    transform: [{ scale: interpolate(t.value, [0, 0.4], [1, 0.9], 'clamp') }],
  }));
  const expandedContent = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0.4, 1], [0, 1], 'clamp'),
    transform: [{ translateY: interpolate(t.value, [0, 1], [-10, 0]) }, { scale: interpolate(t.value, [0, 1], [0.94, 1]) }],
  }));
  return { shell, compactContent, expandedContent };
}
