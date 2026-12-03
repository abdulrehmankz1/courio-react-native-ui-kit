import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { RiderDocument, VehicleType } from '@/services/types';

import { persistOptions } from './storage';

export type RiderDocumentKind = RiderDocument['kind'];
export type RiderDocumentStatus = Exclude<RiderDocument['status'], 'uploading'>;
export type CompletedTrip = { requestId: string; earned: number; tip: number; at: number };

// Paperwork that belongs to the vehicle, so a newly chosen one starts without it.
export const VEHICLE_PAPERS: readonly RiderDocumentKind[] = ['vehicle_registration', 'insurance'];

type RiderState = {
  // Local document statuses layered over the API list, keyed by document kind.
  documents: Partial<Record<RiderDocumentKind, RiderDocumentStatus>>;
  // The vehicle the rider switched to; null means the verified one from the API.
  vehicle: VehicleType | null;
  trips: CompletedTrip[];
  setDocumentStatus: (kind: RiderDocumentKind, status: RiderDocumentStatus) => void;
  chooseVehicle: (type: VehicleType, verified: VehicleType) => void;
  recordTrip: (trip: CompletedTrip) => void;
  reset: () => void;
};

// Persisted history is capped so storage and every write stay small.
export const MAX_RIDER_TRIPS = 200;

const initial = { documents: {}, vehicle: null, trips: [] };

const withoutPapers = (documents: RiderState['documents']) => Object.fromEntries(Object.entries(documents).filter(([kind]) => !VEHICLE_PAPERS.some((k) => k === kind)));

export const useRiderStore = create<RiderState>()(
  persist(
    (set) => ({
      ...initial,
      setDocumentStatus: (kind, status) => set((s) => ({ documents: { ...s.documents, [kind]: status } })),
      chooseVehicle: (type, verified) =>
        set((s) => {
          if (type === (s.vehicle ?? verified)) return s;
          if (type === verified) return { vehicle: null, documents: withoutPapers(s.documents) };
          return { vehicle: type, documents: { ...s.documents, ...Object.fromEntries(VEHICLE_PAPERS.map((k) => [k, 'missing'])) } };
        }),
      recordTrip: (trip) => set((s) => (s.trips.some((t) => t.requestId === trip.requestId && t.at === trip.at) ? s : { trips: [...s.trips, trip].slice(-MAX_RIDER_TRIPS) })),
      reset: () => set(initial),
    }),
    persistOptions<RiderState>('rider', ({ documents, vehicle, trips }) => ({ documents, vehicle, trips })),
  ),
);
