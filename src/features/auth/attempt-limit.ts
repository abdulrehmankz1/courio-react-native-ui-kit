import { useRef, useState } from 'react';

import { useNow } from '@/motion';

export type AttemptLimit = { max: number; cooldownMs: number };

export type AttemptState = { failures: number; lockedUntil: number | null };

export const OTP_LIMIT: AttemptLimit = { max: 5, cooldownMs: 60_000 };

// Counts one wrong try; the last allowed one starts a cooldown and resets the count.
export function recordAttempt({ failures }: AttemptState, { max, cooldownMs }: AttemptLimit, now: number): AttemptState {
  const next = failures + 1;
  return next >= max ? { failures: 0, lockedUntil: now + cooldownMs } : { failures: next, lockedUntil: null };
}

export const secondsLeft = (lockedUntil: number | null, now: number) => (lockedUntil !== null && lockedUntil > now ? Math.ceil((lockedUntil - now) / 1000) : 0);

// Tracks wrong tries for a code entry screen and the cooldown after too many.
export function useAttemptLimit(limit: AttemptLimit) {
  const [state, setState] = useState<AttemptState>({ failures: 0, lockedUntil: null });
  // Async callers can hold a stale render, so the latest count lives in a ref.
  const latest = useRef(state);
  const now = useNow(1000, state.lockedUntil !== null);
  const wait = secondsLeft(state.lockedUntil, now);
  const commit = (next: AttemptState) => {
    latest.current = next;
    setState(next);
    return next;
  };
  return { wait, left: limit.max - state.failures, fail: () => commit(recordAttempt(latest.current, limit, Date.now())), reset: () => commit({ failures: 0, lockedUntil: null }) };
}
