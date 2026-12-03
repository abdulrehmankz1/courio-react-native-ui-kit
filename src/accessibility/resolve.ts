import type { AccessibilityPreferences } from '@/store/preferences';

import type { DeviceAccessibility } from './device';

export type A11yFlags = {
  // A screen reader is in use (device, or forced on in Settings).
  screenReader: boolean;
  // The OS reports a running screen reader, whatever the app preference says.
  deviceScreenReader: boolean;
  boldText: boolean;
  highContrast: boolean;
  largerTargets: boolean;
  // Swipe and hold gestures are replaced by plain buttons.
  tapAlternatives: boolean;
  visualAlerts: boolean;
  simpleMode: boolean;
  // Status is never colour alone: always icon plus text.
  statusIcons: boolean;
  // Decorative looping motion (pulses, radar sweeps, shimmer) may run.
  decorativeMotion: boolean;
  // Minimum touch target in points.
  minTouch: number;
};

export const MIN_TOUCH = 44;
export const LARGE_TOUCH = 56;

type Prefs = Omit<AccessibilityPreferences, 'screenReaderPromptSeen'>;

// Pure: app preferences plus the device snapshot become the flags every screen reads.
export function resolveA11y(prefs: Prefs, device: Pick<DeviceAccessibility, 'screenReader' | 'reduceMotion'>, reduceMotion = device.reduceMotion): A11yFlags {
  const screenReader = prefs.screenReaderMode === 'on' || (prefs.screenReaderMode === 'auto' && device.screenReader);
  const largerTargets = prefs.largerTargets;
  return {
    screenReader,
    deviceScreenReader: device.screenReader,
    boldText: prefs.boldText,
    highContrast: prefs.highContrast,
    largerTargets,
    tapAlternatives: prefs.tapAlternatives || screenReader,
    visualAlerts: prefs.visualAlerts,
    simpleMode: prefs.simpleMode,
    statusIcons: prefs.statusIcons || prefs.highContrast || screenReader,
    decorativeMotion: !prefs.simpleMode && !reduceMotion,
    minTouch: largerTargets ? LARGE_TOUCH : MIN_TOUCH,
  };
}

// Preference patch that copies the device settings ("Match my device").
export function matchDevice(device: DeviceAccessibility): Partial<AccessibilityPreferences> {
  return { screenReaderMode: 'auto', boldText: device.boldText, highContrast: device.highContrast };
}
