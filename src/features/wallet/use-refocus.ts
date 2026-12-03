import { useFocusEffect } from 'expo-router';
import { useCallback, useLayoutEffect, useRef } from 'react';

// Re-reads data when the screen comes back into focus (not on the first focus, which already loads it).
export function useRefetchOnRefocus(...refetches: (() => void)[]) {
  const focused = useRef(false);
  const latest = useRef(refetches);
  useLayoutEffect(() => {
    latest.current = refetches;
  });
  useFocusEffect(
    useCallback(() => {
      if (focused.current) latest.current.forEach((fn) => fn());
      focused.current = true;
    }, []),
  );
}
