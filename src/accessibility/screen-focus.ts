import { useFocusEffect } from 'expo-router';
import { useCallback, type RefObject } from 'react';
import type { HostInstance } from 'react-native';

import { FOCUS_DELAY_MS, focusElement } from './focus';
import { getA11y } from './use-a11y';

// Route change: each time the screen gains focus, the reader starts at its heading instead of a stale control.
export function useScreenHeadingFocus(ref: RefObject<HostInstance | null>, { delay = FOCUS_DELAY_MS }: { delay?: number } = {}) {
  useFocusEffect(
    useCallback(() => {
      if (!getA11y().screenReader) return;
      return focusElement(ref, delay);
    }, [delay, ref]),
  );
}
