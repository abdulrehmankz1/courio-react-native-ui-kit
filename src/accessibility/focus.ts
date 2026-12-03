import { useEffect, type RefObject } from 'react';
import { AccessibilityInfo, type HostInstance } from 'react-native';

import { getA11y } from './use-a11y';

// Screen transitions and sheet springs settle before VoiceOver/TalkBack can take focus.
export const FOCUS_DELAY_MS = 450;

type Target = RefObject<HostInstance | null> | HostInstance | null | undefined;

const resolve = (target: Target): HostInstance | null => {
  if (!target) return null;
  if ('current' in target) return target.current;
  return target;
};

// Moves the screen-reader cursor to an element; returns a cancel function.
export function focusElement(target: Target, delay = FOCUS_DELAY_MS) {
  const t = setTimeout(() => {
    const node = resolve(target);
    if (!node) return;
    try {
      AccessibilityInfo.sendAccessibilityEvent(node, 'focus');
    } catch {
      // Unmounted between scheduling and firing.
    }
  }, delay);
  return () => clearTimeout(t);
}

// Modals and sheets: when `open` turns true (and a screen reader runs), focus lands on their title.
export function useFocusOnOpen(ref: RefObject<HostInstance | null>, open: boolean, { delay = FOCUS_DELAY_MS, always = false }: { delay?: number; always?: boolean } = {}) {
  useEffect(() => {
    if (!open || (!always && !getA11y().screenReader)) return;
    return focusElement(ref, delay);
  }, [always, delay, open, ref]);
}
