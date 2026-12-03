import { create } from 'zustand';

import { usePreferencesStore } from '@/store/preferences';

export type VisualAlertTone = 'info' | 'success' | 'warning' | 'danger';
// banner: edge flash plus a caption; flash: edge flash only (the screen already shows a message, e.g. a toast).
export type VisualAlertMode = 'banner' | 'flash';

export type VisualAlert = { id: number; title: string; tone: VisualAlertTone; mode: VisualAlertMode; source?: string; sticky: boolean };

type VisualAlertState = { current: VisualAlert | null };

export const useVisualAlerts = create<VisualAlertState>()(() => ({ current: null }));

export const VISUAL_ALERT_MS = 3200;

let seq = 0;

export const visualAlertsEnabled = () => usePreferencesStore.getState().visualAlerts;

// Shows a visual stand-in for a sound or haptic; a no-op unless Visual alerts is on.
export function visualAlert(title: string, { tone = 'info', mode = 'banner', source, sticky = false }: { tone?: VisualAlertTone; mode?: VisualAlertMode; source?: string; sticky?: boolean } = {}) {
  if (!visualAlertsEnabled()) return null;
  const alert: VisualAlert = { id: ++seq, title, tone, mode, source, sticky };
  useVisualAlerts.setState({ current: alert });
  return alert.id;
}

export function dismissVisualAlert(id?: number) {
  const { current } = useVisualAlerts.getState();
  if (!current || (id !== undefined && current.id !== id)) return;
  useVisualAlerts.setState({ current: null });
}

// Clears a sticky alert started by a looping sound when that sound stops.
export function clearVisualAlertFor(source: string) {
  if (useVisualAlerts.getState().current?.source === source) useVisualAlerts.setState({ current: null });
}

type Cue = { title: string; tone: VisualAlertTone };

// Caption shown for each event-level sound; interface ticks (tap, toggle, sent) already have visible feedback.
export const SOUND_CUES: Readonly<Record<string, Cue>> = {
  success: { title: 'Done', tone: 'success' },
  error: { title: 'Something went wrong', tone: 'danger' },
  notify: { title: 'New notification', tone: 'info' },
  delivered: { title: 'Parcel delivered', tone: 'success' },
  'swipe-complete': { title: 'Confirmed', tone: 'success' },
  'radar-ping': { title: 'Looking for a courier', tone: 'info' },
  match: { title: 'Courier found', tone: 'success' },
  'courier-arrived': { title: 'Your courier is here', tone: 'info' },
  'customer-coming': { title: 'Customer is on the way', tone: 'info' },
  'message-received': { title: 'New message', tone: 'info' },
  'request-alert': { title: 'New delivery request', tone: 'warning' },
  'call-ring': { title: 'Calling…', tone: 'info' },
};

export const visualCueForSound = (id: string): Cue | undefined => SOUND_CUES[id];

export function signalSound(id: string, { loop = false, mode = 'banner' }: { loop?: boolean; mode?: VisualAlertMode } = {}) {
  const cue = visualCueForSound(id);
  if (!cue) return null;
  const current = useVisualAlerts.getState().current;
  if (current?.source === id) return current.id;
  return visualAlert(cue.title, { tone: cue.tone, mode, source: id, sticky: loop });
}

export const resetVisualAlerts = () => useVisualAlerts.setState({ current: null });
