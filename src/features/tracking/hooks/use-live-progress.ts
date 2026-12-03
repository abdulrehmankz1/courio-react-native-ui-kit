import { useEffect, useState } from 'react';
import { cancelAnimation, useSharedValue, withTiming } from 'react-native-reanimated';

import { easings, useNow, useReduceMotion } from '@/motion';

export const DEMO_TRIP_MS = 90_000;

export type LiveSnapshot = { progress: number; etaMinutes: number; arrived: boolean };

export function snapshotAt(elapsedMs: number, start: number, etaMinutes: number, durationMs = DEMO_TRIP_MS): LiveSnapshot {
  const f = durationMs <= 0 ? 1 : Math.min(1, Math.max(0, elapsedMs / durationMs));
  return { progress: start + (1 - start) * f, etaMinutes: Math.max(0, Math.ceil(etaMinutes * (1 - f))), arrived: f >= 1 };
}

const tripStarts = new Map<string, number>();
// Oldest trips are forgotten past this, so the shared map can't grow for the whole app session.
export const MAX_TRIPS = 32;

function rememberTrip(id: string, at: number) {
  tripStarts.delete(id);
  tripStarts.set(id, at);
  while (tripStarts.size > MAX_TRIPS) {
    const oldest = tripStarts.keys().next().value;
    if (oldest === undefined) break;
    tripStarts.delete(oldest);
  }
}

// Trips are keyed by order so the map variants share one simulated journey; the UI thread tweens, JS only snapshots.
export function useLiveProgress({ id, start, etaMinutes, live, durationMs = DEMO_TRIP_MS }: { id: string; start: number; etaMinutes: number; live: boolean; durationMs?: number }) {
  const reduce = useReduceMotion();
  const [{ startedAt, initial }] = useState(() => {
    const now = Date.now();
    const at = tripStarts.get(id) ?? now;
    rememberTrip(id, at);
    return { startedAt: at, initial: live ? snapshotAt(now - at, start, etaMinutes, durationMs) : null };
  });
  const progress = useSharedValue(initial ? initial.progress : start);
  const [arrived, setArrived] = useState(initial ? initial.arrived : start >= 1);
  const now = useNow(reduce ? 4000 : 1000, live && !arrived);
  const snapshot = live ? snapshotAt(now - startedAt, start, etaMinutes, durationMs) : { progress: start, etaMinutes, arrived };

  useEffect(() => {
    if (!live) return;
    const remaining = Math.max(0, durationMs - (Date.now() - startedAt));
    if (!reduce) progress.set(withTiming(1, { duration: remaining, easing: easings.linear }));
    const t = setTimeout(() => setArrived(true), remaining);
    return () => {
      clearTimeout(t);
      cancelAnimation(progress);
    };
  }, [durationMs, live, progress, reduce, startedAt]);

  useEffect(() => {
    if (live && reduce) progress.set(snapshot.progress);
  }, [live, progress, reduce, snapshot.progress]);

  return { progress, current: snapshot.progress, etaMinutes: snapshot.etaMinutes, arrived: live ? arrived || snapshot.arrived : arrived };
}

export const resetTrips = () => tripStarts.clear();

// Starts a simulated trip `remainingMs` before arrival (deep links into a late stage, tests).
export const seedTrip = (id: string, remainingMs: number, durationMs = DEMO_TRIP_MS) => rememberTrip(id, Date.now() - Math.max(0, durationMs - remainingMs));

export const tripCount = () => tripStarts.size;

// Where an order's simulated trip is now, for screens that show it without running it (order detail, call, chat).
export function tripSnapshot(id: string, start: number, etaMinutes: number, now = Date.now(), durationMs = DEMO_TRIP_MS): LiveSnapshot {
  const at = tripStarts.get(id);
  return at === undefined ? { progress: start, etaMinutes, arrived: start >= 1 } : snapshotAt(now - at, start, etaMinutes, durationMs);
}

// Ticking tripSnapshot; `live` false freezes it at the fixture values.
export function useTripSnapshot(id: string, start: number, etaMinutes: number, live: boolean) {
  const now = useNow(1000, live);
  return live ? tripSnapshot(id, start, etaMinutes, now) : { progress: start, etaMinutes, arrived: start >= 1 };
}

// Milliseconds until a known trip arrives, or null when no screen has started it yet.
export const tripRemainingMs = (id: string, now = Date.now(), durationMs = DEMO_TRIP_MS) => {
  const at = tripStarts.get(id);
  return at === undefined ? null : Math.max(0, durationMs - (now - at));
};
