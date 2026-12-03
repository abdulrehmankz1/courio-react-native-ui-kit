import { useCallback, useEffect, useState } from 'react';
import { cancelAnimation, Easing, ReduceMotion, useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { timing } from '@/motion';

import { LEG_DURATION_MS, legStartFraction, type JobStage } from '../logic';
import { useRiderJobStore } from '../store';

const ARRIVED_AT = 0.985;

// Demo-speed leg: starts where the stored departure time says, so a new leg is always in transit.
export function useLegProgress(stage: JobStage) {
  const progress = useSharedValue(0);
  const [tick, setTick] = useState({ stage, percent: 0 });
  const report = useCallback((at: JobStage, percent: number) => setTick({ stage: at, percent }), []);

  useEffect(() => {
    const duration = LEG_DURATION_MS[stage];
    const start = legStartFraction(useRiderJobStore.getState().legStartedAt, Date.now(), duration);
    progress.set(start);
    if (start < 1) progress.set(withTiming(1, { duration: duration * (1 - start), easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
    return () => cancelAnimation(progress);
  }, [stage, progress]);

  useAnimatedReaction(
    () => Math.floor(progress.value * 100),
    (now, prev) => {
      if (now !== prev) scheduleOnRN(report, stage, now);
    },
  );

  const arriveNow = useCallback(() => {
    useRiderJobStore.getState().skipLeg();
    cancelAnimation(progress);
    progress.set(withTiming(1, { ...timing('slower', 'decelerate'), reduceMotion: ReduceMotion.Never }));
  }, [progress]);

  // A stale reading from the previous leg never counts as arrival on the new one.
  const fraction = tick.stage === stage ? tick.percent / 100 : 0;
  return { progress, fraction, arrived: fraction >= ARRIVED_AT, arriveNow };
}
