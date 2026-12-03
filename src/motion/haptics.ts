import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { useVisualAlerts, visualAlert, type VisualAlertTone } from '@/accessibility/visual-alerts';
import { usePreferencesStore } from '@/store/preferences';

type HapticKind = 'selection' | 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';

// Notification haptics carry meaning, so Visual alerts flashes the screen edge for them too.
export const HAPTIC_CUES: Partial<Record<HapticKind, { title: string; tone: VisualAlertTone }>> = {
  success: { title: 'Done', tone: 'success' },
  warning: { title: 'Warning', tone: 'warning' },
  error: { title: 'Something went wrong', tone: 'danger' },
};

// Flash only: never replaces a caption a sound or toast already raised.
export function hapticVisualCue(kind: HapticKind) {
  const cue = HAPTIC_CUES[kind];
  if (!cue || useVisualAlerts.getState().current) return null;
  return visualAlert(cue.title, { tone: cue.tone, mode: 'flash' });
}

const enabled = () => Platform.OS !== 'web' && usePreferencesStore.getState().haptics;

export function haptic(kind: HapticKind = 'light') {
  hapticVisualCue(kind);
  if (!enabled()) return;
  const isAndroid = Platform.OS === 'android';
  const run = () => {
    switch (kind) {
      case 'selection':
        return Haptics.selectionAsync();
      case 'success':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      case 'warning':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      case 'error':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      case 'heavy':
        return Haptics.impactAsync(isAndroid ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Heavy);
      case 'medium':
        return Haptics.impactAsync(isAndroid ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium);
      default:
        return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };
  run().catch(() => undefined);
}
