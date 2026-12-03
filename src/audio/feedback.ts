import { haptic } from '@/motion/haptics';

import { sound, type PlayOptions } from './sound';
import type { SoundId } from './sounds';

type HapticKind = Parameters<typeof haptic>[0];

// One call = the matching haptic plus the sound; both follow the user's preferences.
export function cue(id: SoundId, kind: HapticKind | null, options?: PlayOptions) {
  if (kind) haptic(kind);
  return sound.play(id, options);
}

// Options pass through to sound.play, e.g. `{ visual: 'flash' }` when the caller already shows a message.
export const feedback = {
  success: (o?: PlayOptions) => cue('success', 'success', o),
  error: (o?: PlayOptions) => cue('error', 'error', o),
  notify: (o?: PlayOptions) => cue('notify', 'light', o),
  tap: () => cue('tap', 'selection', { tap: true }),
  toggle: () => cue('toggle', 'selection', { tap: true }),
  confirm: (o?: PlayOptions) => cue('toggle', 'success', o),
  swipeComplete: (o?: PlayOptions) => cue('swipe-complete', 'success', o),
  match: (o?: PlayOptions) => cue('match', 'success', o),
  delivered: (o?: PlayOptions) => cue('delivered', 'success', o),
  courierArrived: (o?: PlayOptions) => cue('courier-arrived', 'success', o),
  customerComing: (o?: PlayOptions) => cue('customer-coming', 'medium', o),
  messageSent: () => cue('message-sent', null),
  messageReceived: (o?: PlayOptions) => cue('message-received', 'light', o),
};
