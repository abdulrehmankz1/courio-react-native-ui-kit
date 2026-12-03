import { AccessibilityInfo, Platform } from 'react-native';
import { create } from 'zustand';

export type AnnouncePriority = 'low' | 'default' | 'high';

export type AnnounceOptions = {
  priority?: AnnouncePriority;
  // Wait for current speech to finish (default) instead of interrupting it; high priority interrupts.
  queue?: boolean;
  // Off for running values (typed amounts) where "5" then "50" must both be spoken.
  dedupe?: boolean;
};

export type Announcement = { id: number; message: string; priority: AnnouncePriority };

type AnnouncerState = { current: Announcement | null; hosts: number; history: { message: string; at: number }[] };

export const useAnnouncer = create<AnnouncerState>()(() => ({ current: null, hosts: 0, history: [] }));

// The same (or overlapping) sentence inside this window is spoken once, e.g. a toast and its watcher.
export const ANNOUNCE_DEDUPE_MS = 3000;
const HISTORY = 6;

let seq = 0;

const normalize = (m: string) => m.trim().replace(/\s+/g, ' ').toLowerCase().replace(/[.!]+$/, '');

export function isDuplicateAnnouncement(message: string, history: readonly { message: string; at: number }[], now = Date.now()) {
  const m = normalize(message);
  return history.some((h) => now - h.at < ANNOUNCE_DEDUPE_MS && (h.message.includes(m) || m.includes(h.message)));
}

// Speaks a message through VoiceOver/TalkBack; Android and web use the LiveAnnouncer region when it is mounted.
export function announce(message: string, { priority = 'default', queue = priority !== 'high', dedupe = true }: AnnounceOptions = {}) {
  const text = message.trim();
  if (!text) return false;
  const now = Date.now();
  const { history, hosts } = useAnnouncer.getState();
  if (dedupe && isDuplicateAnnouncement(text, history, now)) return false;
  const item: Announcement = { id: ++seq, message: text, priority };
  useAnnouncer.setState({ current: item, history: [...history.filter((h) => now - h.at < ANNOUNCE_DEDUPE_MS), { message: normalize(text), at: now }].slice(-HISTORY) });
  const useRegion = hosts > 0 && Platform.OS !== 'ios';
  if (!useRegion && Platform.OS !== 'web') {
    if (typeof AccessibilityInfo.announceForAccessibilityWithOptions === 'function') AccessibilityInfo.announceForAccessibilityWithOptions(text, { queue, priority });
    else AccessibilityInfo.announceForAccessibility(text);
  }
  return true;
}

export function registerAnnouncerHost() {
  useAnnouncer.setState((s) => ({ hosts: s.hosts + 1 }));
  return () => useAnnouncer.setState((s) => ({ hosts: Math.max(0, s.hosts - 1) }));
}

export const resetAnnouncer = () => useAnnouncer.setState({ current: null, history: [] });
