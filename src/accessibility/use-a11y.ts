import { useEffect, useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useReduceMotion } from '@/motion/reduce-motion';
import { usePreferencesStore } from '@/store/preferences';

import { startDeviceAccessibility, useDeviceAccessibility } from './device';
import { resolveA11y, type A11yFlags } from './resolve';

export function useA11yPreferences() {
  return usePreferencesStore(
    useShallow((s) => ({
      screenReaderMode: s.screenReaderMode,
      boldText: s.boldText,
      highContrast: s.highContrast,
      largerTargets: s.largerTargets,
      tapAlternatives: s.tapAlternatives,
      visualAlerts: s.visualAlerts,
      simpleMode: s.simpleMode,
      statusIcons: s.statusIcons,
    })),
  );
}

// Resolved accessibility flags (app preferences + live OS settings) for any component.
export function useA11y(): A11yFlags {
  const prefs = useA11yPreferences();
  const device = useDeviceAccessibility(useShallow((s) => ({ screenReader: s.screenReader, reduceMotion: s.reduceMotion })));
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    startDeviceAccessibility();
  }, []);
  return useMemo(() => resolveA11y(prefs, device, reduceMotion), [prefs, device, reduceMotion]);
}

// Non-hook read for event handlers and module code (toast, feedback).
export function getA11y(): A11yFlags {
  const device = useDeviceAccessibility.getState();
  return resolveA11y(usePreferencesStore.getState(), device);
}

// False under Simple mode or reduced motion: gate decorative loops (pulses, radar sweeps, shimmer) on it.
export const useDecorativeMotion = () => useA11y().decorativeMotion;
