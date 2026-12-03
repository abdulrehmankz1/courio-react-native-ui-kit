import { Easing, type WithSpringConfig, type WithTimingConfig } from 'react-native-reanimated';

export const durations = {
  instant: 90,
  fast: 160,
  base: 240,
  slow: 360,
  slower: 520,
  ambient: 1800,
} as const;

export const easings = {
  standard: Easing.bezier(0.2, 0, 0, 1),
  emphasized: Easing.bezier(0.3, 0, 0, 1),
  decelerate: Easing.bezier(0, 0, 0, 1),
  accelerate: Easing.bezier(0.3, 0, 1, 1),
  inOut: Easing.inOut(Easing.cubic),
  linear: Easing.linear,
} as const;

export const springs = {
  snappy: { damping: 26, stiffness: 380, mass: 1 },
  gentle: { damping: 22, stiffness: 180, mass: 1 },
  bouncy: { damping: 14, stiffness: 220, mass: 1 },
  press: { damping: 30, stiffness: 520, mass: 0.8 },
  sheet: { damping: 32, stiffness: 300, mass: 1, overshootClamping: false },
  island: { damping: 19, stiffness: 210, mass: 0.9 },
  indicator: { damping: 24, stiffness: 300, mass: 0.9 },
} as const satisfies Record<string, WithSpringConfig>;

export type SpringPreset = keyof typeof springs;

// A worklet so gesture and animation callbacks on the UI runtime can build configs too.
export function timing(duration?: keyof typeof durations, easing?: keyof typeof easings): WithTimingConfig {
  'worklet';
  return { duration: durations[duration ?? 'base'], easing: easings[easing ?? 'standard'] };
}

export const pressScale = { subtle: 0.98, default: 0.96, strong: 0.92 } as const;
