import { useCallback, useEffect, useRef, useState } from 'react';

type Timer = ReturnType<typeof setTimeout>;

// Schedules callbacks that are cancelled when the component unmounts.
export function useTimeout() {
  const timers = useRef(new Set<Timer>());
  useEffect(() => {
    const active = timers.current;
    return () => {
      active.forEach(clearTimeout);
      active.clear();
    };
  }, []);
  return useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
    return id;
  }, []);
}

// Like useTimeout, but a second call while one is pending is ignored (double taps, repeated submits).
export function useSafeAction() {
  const later = useTimeout();
  const pending = useRef(false);
  return useCallback(
    (fn: () => void, ms: number) => {
      if (pending.current) return false;
      pending.current = true;
      later(() => {
        pending.current = false;
        fn();
      }, ms);
      return true;
    },
    [later],
  );
}

// The current time, re-read every `intervalMs` while enabled; one shared clock for countdowns and elapsed timers.
export function useNow(intervalMs = 1000, enabled = true) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled) return;
    // Catches up at once, not one tick late with the value left from when the clock was off.
    const first = setTimeout(() => setNow(Date.now()), 0);
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [enabled, intervalMs]);
  return now;
}
