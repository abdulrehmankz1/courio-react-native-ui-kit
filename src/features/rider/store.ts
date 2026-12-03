import { create } from 'zustand';

import type { RideRequest } from '@/services';
import { onSessionReset, useRiderStore } from '@/store';

import { LEG_DURATION_MS, type JobStage, type ProofMethod } from './logic';

type RiderJobState = {
  offer?: RideRequest;
  request?: RideRequest;
  stage: JobStage;
  // When the current leg began, so the map resumes mid-leg instead of restarting.
  legStartedAt?: number;
  // Set once the drop-off proof is done; navigation then shows the summary.
  proof?: ProofMethod;
  receiveOffer: (offer: RideRequest) => void;
  dismissOffer: () => void;
  accept: (request: RideRequest) => void;
  pickedUp: () => void;
  skipLeg: () => void;
  handOver: (method: ProofMethod) => void;
  complete: () => number;
  reset: () => void;
};

export const DELIVERY_TIP = 3;

export const useRiderJobStore = create<RiderJobState>()((set, get) => ({
  stage: 'toPickup',
  receiveOffer: (offer) => set({ offer }),
  dismissOffer: () => set({ offer: undefined }),
  accept: (request) => set({ request, offer: undefined, stage: 'toPickup', legStartedAt: Date.now(), proof: undefined }),
  pickedUp: () => set({ stage: 'toDrop', legStartedAt: Date.now() }),
  skipLeg: () => set((s) => ({ legStartedAt: Date.now() - LEG_DURATION_MS[s.stage] })),
  handOver: (proof) => set({ proof }),
  complete: () => {
    const { request } = get();
    const earned = (request?.fare.amount ?? 0) + DELIVERY_TIP;
    if (request) useRiderStore.getState().recordTrip({ requestId: request.id, earned, tip: DELIVERY_TIP, at: Date.now() });
    set({ request: undefined, stage: 'toPickup', legStartedAt: undefined, proof: undefined });
    return earned;
  },
  reset: () => set({ offer: undefined, request: undefined, stage: 'toPickup', legStartedAt: undefined, proof: undefined }),
}));

onSessionReset('riderJob', () => useRiderJobStore.getState().reset());
