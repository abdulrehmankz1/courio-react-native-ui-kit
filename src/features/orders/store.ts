import { create } from 'zustand';

import type { Money, Order } from '@/services';
import { onSessionReset } from '@/store';

export type OrderPatch = Partial<Pick<Order, 'status' | 'cancelReason' | 'rating' | 'eta'>>;

export type DropOffPreference = 'hand' | 'door' | 'concierge' | 'neighbor';

export type DeliveryInstructions = { preference: DropOffPreference; gateCode: string; note: string; ringBell: boolean; remember: boolean };

type OrderActivityState = {
  patches: Record<string, OrderPatch>;
  tips: Record<string, Money>;
  instructions: Record<string, DeliveryInstructions>;
  patch: (id: string, patch: OrderPatch) => void;
  setTip: (id: string, tip: Money) => void;
  setInstructions: (id: string, value: DeliveryInstructions) => void;
  reset: () => void;
};

export const useOrderActivityStore = create<OrderActivityState>((set) => ({
  patches: {},
  tips: {},
  instructions: {},
  patch: (id, patch) => set((s) => ({ patches: { ...s.patches, [id]: { ...s.patches[id], ...patch } } })),
  setTip: (id, tip) => set((s) => ({ tips: { ...s.tips, [id]: tip } })),
  setInstructions: (id, value) => set((s) => ({ instructions: { ...s.instructions, [id]: value } })),
  reset: () => set({ patches: {}, tips: {}, instructions: {} }),
}));

onSessionReset('orderActivity', () => useOrderActivityStore.getState().reset());

export const applyPatch = (order: Order, patches: Record<string, OrderPatch>): Order => {
  const p = patches[order.id];
  return p ? { ...order, ...p } : order;
};
