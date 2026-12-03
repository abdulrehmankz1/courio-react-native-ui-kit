import { create } from 'zustand';

import { MINUTE_MS } from '@/services/time';

export type HandoffStage = 'pickup' | 'dropoff';

export type HandoffPhase = 'idle' | 'arrived' | 'coming' | 'needsTime' | 'completed';

type HandoffState = {
  orderId: string | null;
  stage: HandoffStage;
  phase: HandoffPhase;
  arrivedAt: number | null;
  extraMinutes: number;
  // Absolute end of the customer's extra time, so every screen counts down from the same moment.
  deadline: number | null;
  announcedAt: number | null;
  courierArrived: (orderId: string, stage: HandoffStage) => void;
  // True only for the first caller per arrival, so the banner and sound fire once across screens.
  announce: () => boolean;
  customerComing: () => void;
  customerNeedsTime: (minutes: number) => void;
  complete: () => void;
  reset: () => void;
};

const initial = {
  orderId: null,
  stage: 'dropoff' as HandoffStage,
  phase: 'idle' as HandoffPhase,
  arrivedAt: null,
  extraMinutes: 0,
  deadline: null,
  announcedAt: null,
};

export const isLiveHandoff = (phase: HandoffPhase) => phase === 'arrived' || phase === 'coming' || phase === 'needsTime';

// A handoff is keyed by order and stage, so a pickup is never blocked by an earlier drop-off on the same order.
export const isSameHandoff = (s: Pick<HandoffState, 'orderId' | 'stage'>, orderId: string, stage: HandoffStage) => s.orderId === orderId && s.stage === stage;

export const useHandoffStore = create<HandoffState>()((set, get) => ({
  ...initial,
  courierArrived: (orderId, stage) => {
    const s = get();
    if (isSameHandoff(s, orderId, stage) && s.phase !== 'idle') return;
    set({ orderId, stage, phase: 'arrived', arrivedAt: Date.now(), extraMinutes: 0, deadline: null });
  },
  announce: () => {
    const { arrivedAt, announcedAt, phase } = get();
    if (!arrivedAt || announcedAt === arrivedAt || phase === 'idle' || phase === 'completed') return false;
    set({ announcedAt: arrivedAt });
    return true;
  },
  customerComing: () => set((s) => (s.phase === 'arrived' || s.phase === 'needsTime' ? { phase: 'coming' } : s)),
  customerNeedsTime: (extraMinutes) =>
    set((s) => (s.phase === 'arrived' || s.phase === 'coming' ? { phase: 'needsTime', extraMinutes, deadline: Date.now() + extraMinutes * MINUTE_MS } : s)),
  complete: () => set({ phase: 'completed' }),
  reset: () => set(initial),
}));
