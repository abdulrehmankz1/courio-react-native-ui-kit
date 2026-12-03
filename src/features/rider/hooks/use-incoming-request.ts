import { useEffect, useRef } from 'react';

import { cue } from '@/audio';
import { toast } from '@/design-system';
import { getNextRideRequest } from '@/services';
import { useRiderStore, useRoleStore } from '@/store';

import { REQUEST_FIRST_MS, REQUEST_REARM_MS } from '../logic';
import { useRiderJobStore } from '../store';

export function useIncomingRequest() {
  const online = useRoleStore((s) => s.riderOnline);
  const busy = useRiderJobStore((s) => !!s.request);
  const offer = useRiderJobStore((s) => s.offer);
  const served = useRef(false);

  useEffect(() => {
    if (!online) served.current = false;
    if (!online || busy || offer) return;
    let live = true;
    // Right after a finished trip the next offer waits the full re-arm delay.
    const last = useRiderStore.getState().trips.at(-1);
    const rested = served.current || (!!last && Date.now() - last.at < REQUEST_REARM_MS);
    const timer = setTimeout(() => {
      getNextRideRequest(useRiderStore.getState().trips.map((t) => t.requestId)).then((next) => {
        if (!live) return;
        served.current = true;
        useRiderJobStore.getState().receiveOffer(next);
        cue('notify', 'success');
      }, () => {
        if (live) toast.error('Couldn’t load ride requests', 'Go offline and back online to try again.');
      });
    }, rested ? REQUEST_REARM_MS : REQUEST_FIRST_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [online, busy, offer]);

  useEffect(() => {
    if (!online) useRiderJobStore.getState().dismissOffer();
  }, [online]);

  return offer;
}
