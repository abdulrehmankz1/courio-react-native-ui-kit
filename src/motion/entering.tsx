import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOut,
  LinearTransition,
  ZoomIn,
} from 'react-native-reanimated';

import { useReduceMotion, useReduceMotionMode } from './reduce-motion';
import { durations, springs } from './tokens';

export type EnterPreset = 'fadeUp' | 'fadeDown' | 'fade' | 'zoom';

const builders = { fadeUp: FadeInDown, fadeDown: FadeInUp, fade: FadeIn, zoom: ZoomIn } as const;

export const STAGGER_STEP = 55;
const MAX_STAGGER_INDEX = 10;

// With reduced motion no layout animation is attached at all: Reanimated can leave entering views at opacity 0.
export function useMotionOrNone() {
  const reduce = useReduceMotion();
  return <T,>(anim: T): T | undefined => (reduce ? undefined : anim);
}

export function useEntering() {
  const mode = useReduceMotionMode();
  const reduce = useReduceMotion();
  return (index = 0, preset: EnterPreset = 'fadeUp', step = STAGGER_STEP) => {
    if (reduce) return undefined;
    const delay = Math.min(index, MAX_STAGGER_INDEX) * step;
    const base = builders[preset].delay(delay).reduceMotion(mode);
    return preset === 'fade'
      ? base.duration(durations.slow)
      : base.springify().damping(springs.gentle.damping).stiffness(springs.gentle.stiffness);
  };
}

export function useLayoutTransition() {
  const mode = useReduceMotionMode();
  const reduce = useReduceMotion();
  if (reduce) return undefined;
  return LinearTransition.springify().damping(springs.snappy.damping).stiffness(springs.snappy.stiffness).reduceMotion(mode);
}

export function useExiting() {
  const mode = useReduceMotionMode();
  const reduce = useReduceMotion();
  if (reduce) return undefined;
  return FadeOut.duration(durations.fast).reduceMotion(mode);
}

type StaggerItemProps = {
  index?: number;
  preset?: EnterPreset;
  step?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function StaggerItem({ index = 0, preset = 'fadeUp', step, style, children }: StaggerItemProps) {
  const entering = useEntering();
  return (
    <Animated.View entering={entering(index, preset, step)} style={style}>
      {children}
    </Animated.View>
  );
}
