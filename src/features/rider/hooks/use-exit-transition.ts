import { useCallback } from 'react';
import { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { timing } from '@/motion';

export function useExitTransition(distance = 36) {
  const leave = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ opacity: interpolate(leave.value, [0, 1], [1, 0]), transform: [{ translateY: leave.value * distance }, { scale: interpolate(leave.value, [0, 1], [1, 0.97]) }] }));
  const run = useCallback(
    (then: () => void) => {
      leave.set(
        withTiming(1, timing('base', 'accelerate'), (finished) => {
          if (finished) scheduleOnRN(then);
        }),
      );
    },
    [leave],
  );
  return { style, run };
}
