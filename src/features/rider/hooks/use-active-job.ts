import { useEffect, useState } from 'react';

import { getRideRequest } from '@/services';

import { useRiderJobStore } from '../store';

// Returns the accepted job; opening a screen directly seeds the demo request so every screen is showable.
export function useActiveJob() {
  const request = useRiderJobStore((s) => s.request);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (useRiderJobStore.getState().request) return;
    let live = true;
    getRideRequest().then(
      (seed) => {
        if (live && !useRiderJobStore.getState().request) useRiderJobStore.getState().accept(seed);
      },
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, []);

  return { request, failed };
}
