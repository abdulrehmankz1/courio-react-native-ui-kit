import { ReduceMotion, useReducedMotion } from 'react-native-reanimated';

import { usePreferencesStore } from '@/store/preferences';

export function useReduceMotion() {
  const system = useReducedMotion();
  const preference = usePreferencesStore((s) => s.motion);
  if (preference === 'reduced') return true;
  if (preference === 'full') return false;
  return system;
}

export function useReduceMotionMode(): ReduceMotion {
  const preference = usePreferencesStore((s) => s.motion);
  if (preference === 'reduced') return ReduceMotion.Always;
  if (preference === 'full') return ReduceMotion.Never;
  return ReduceMotion.System;
}
