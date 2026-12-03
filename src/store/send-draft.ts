import { create } from 'zustand';

import type { Address, PackageInfo, Recipient, ServiceType } from '@/services/types';

export type ScheduleDraft = { mode: 'now' | 'later'; at?: string };

export type ExtrasDraft = { insurance: boolean; coupon?: string; notes: string; express: boolean };

export type SendDraft = {
  service: ServiceType;
  pickup: Address | null;
  drop: Address | null;
  stops: Address[];
  package: PackageInfo;
  vehicleId: string | null;
  schedule: ScheduleDraft;
  recipient: Recipient;
  extras: ExtrasDraft;
  paymentMethodId: string | null;
  international: boolean;
};

type SendDraftState = SendDraft & {
  setService: (service: ServiceType) => void;
  setPickup: (address: Address | null) => void;
  setDrop: (address: Address | null) => void;
  swapPoints: () => void;
  addStop: (address: Address) => void;
  removeStop: (id: string) => void;
  reorderStops: (from: number, to: number) => void;
  // Replaces the intermediate stops; pass `drop` to update the final drop-off in the same update.
  setStops: (stops: Address[], drop?: Address | null) => void;
  setPackage: (patch: Partial<PackageInfo>) => void;
  setVehicle: (vehicleId: string | null) => void;
  setSchedule: (schedule: ScheduleDraft) => void;
  setRecipient: (patch: Partial<Recipient>) => void;
  setExtras: (patch: Partial<ExtrasDraft>) => void;
  setPaymentMethod: (id: string | null) => void;
  setInternational: (value: boolean) => void;
  reset: () => void;
};

const initialDraft = (): SendDraft => ({
  service: 'send',
  pickup: null,
  drop: null,
  stops: [],
  package: { size: 'S', weightKg: 1, description: '', fragile: false },
  vehicleId: null,
  schedule: { mode: 'now' },
  recipient: { name: '', phone: '' },
  extras: { insurance: false, notes: '', express: false },
  paymentMethodId: null,
  international: false,
});

export const useSendDraftStore = create<SendDraftState>()((set) => ({
  ...initialDraft(),
  setService: (service) => set({ service, international: service === 'international' }),
  setPickup: (pickup) => set({ pickup }),
  setDrop: (drop) => set({ drop }),
  swapPoints: () => set((s) => ({ pickup: s.drop, drop: s.pickup })),
  addStop: (address) => set((s) => ({ stops: [...s.stops, address] })),
  removeStop: (id) => set((s) => ({ stops: s.stops.filter((a) => a.id !== id) })),
  reorderStops: (from, to) =>
    set((s) => {
      const stops = [...s.stops];
      const [moved] = stops.splice(from, 1);
      if (moved) stops.splice(to, 0, moved);
      return { stops };
    }),
  setStops: (stops, drop) => set(drop === undefined ? { stops } : { stops, drop }),
  setPackage: (patch) => set((s) => ({ package: { ...s.package, ...patch } })),
  setVehicle: (vehicleId) => set({ vehicleId }),
  setSchedule: (schedule) => set({ schedule }),
  setRecipient: (patch) => set((s) => ({ recipient: { ...s.recipient, ...patch } })),
  setExtras: (patch) => set((s) => ({ extras: { ...s.extras, ...patch } })),
  setPaymentMethod: (paymentMethodId) => set({ paymentMethodId }),
  setInternational: (international) => set({ international }),
  reset: () => set(initialDraft()),
}));
