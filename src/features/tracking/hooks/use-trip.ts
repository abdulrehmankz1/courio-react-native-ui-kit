import { useEffect } from 'react';

import type { Tracking } from '@/services';

import { isLive } from '../../orders/order-rules';
import { useArrivalClock } from '../arrival-clock';
import { handoffStageFor } from './use-arrival-handoff';
import { useLiveProgress } from './use-live-progress';

export function useTripState(data: Tracking) {
  const live = isLive(data.order.status) && !!data.courier;
  const trip = useLiveProgress({ id: data.order.id, start: data.order.status === 'delivered' ? 1 : data.progress, etaMinutes: data.etaMinutes, live });
  const { id } = data.order;
  const stage = handoffStageFor(data.order.status);
  useEffect(() => {
    if (live && !trip.arrived) useArrivalClock.getState().watch(id, stage);
  }, [id, live, stage, trip.arrived]);
  return trip;
}
