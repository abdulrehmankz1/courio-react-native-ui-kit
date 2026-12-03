import { create } from 'zustand';

import { onSessionReset, useHandoffStore, type HandoffStage } from '@/store';

import { isLive } from '../orders/order-rules';
import { useOrderActivityStore } from '../orders/store';
import { resetTrips, tripRemainingMs } from './hooks/use-live-progress';

type ArrivalClockState = {
  pending: Record<string, HandoffStage>;
  watch: (orderId: string, stage: HandoffStage) => void;
  clear: (orderId: string) => void;
  reset: () => void;
};

// Live trips the app keeps timing after their tracking screen closes.
export const useArrivalClock = create<ArrivalClockState>()((set) => ({
  pending: {},
  watch: (orderId, stage) => set((s) => (s.pending[orderId] === stage ? s : { pending: { ...s.pending, [orderId]: stage } })),
  clear: (orderId) =>
    set((s) => {
      if (!(orderId in s.pending)) return s;
      const pending = { ...s.pending };
      delete pending[orderId];
      return { pending };
    }),
  reset: () => set({ pending: {} }),
}));

// A cancelled or finished order keeps no timer, even if its tracking screen is gone.
const stillLive = (id: string) => {
  const status = useOrderActivityStore.getState().patches[id]?.status;
  return !status || isLive(status);
};

export function dueArrivals(pending: Record<string, HandoffStage>, now = Date.now()) {
  return Object.entries(pending).filter(([id]) => stillLive(id) && tripRemainingMs(id, now) === 0);
}

useOrderActivityStore.subscribe(() => {
  for (const id of Object.keys(useArrivalClock.getState().pending)) {
    if (stillLive(id)) continue;
    useArrivalClock.getState().clear(id);
    if (useHandoffStore.getState().orderId === id) useHandoffStore.getState().reset();
  }
});

onSessionReset('arrivalClock', () => {
  useArrivalClock.getState().reset();
  resetTrips();
});
