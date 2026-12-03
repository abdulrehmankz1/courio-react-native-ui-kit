import { useEffect, useRef } from 'react';

import { useNow } from '@/motion';
import { useHandoffStore, type HandoffPhase, type HandoffStage } from '@/store';

import { onArrivedNotify, onCustomerComing, onCustomerNeedsTime } from '../handoff-events';
import { CALL_SUGGEST_AFTER_S, secondsUntil } from '../logic';

export function useHandoff(orderId: string | undefined, stage: HandoffStage) {
  const store = useHandoffStore();
  const mine = !!orderId && store.orderId === orderId && store.stage === stage;
  const phase: HandoffPhase = mine ? store.phase : 'idle';
  const live = phase === 'arrived' || phase === 'coming' || phase === 'needsTime';
  const now = useNow(1000, live);
  const previous = useRef<HandoffPhase>('idle');

  useEffect(() => {
    if (previous.current === phase) return;
    previous.current = phase;
    if (phase === 'coming') onCustomerComing();
    if (phase === 'needsTime') {
      onCustomerNeedsTime(store.extraMinutes);
    }
  }, [phase, store.extraMinutes]);

  const waited = mine && store.arrivedAt ? Math.max(0, Math.floor((now - store.arrivedAt) / 1000)) : 0;
  const remaining = phase === 'needsTime' ? Math.min(store.extraMinutes * 60, secondsUntil(store.deadline, now)) : 0;

  return {
    phase,
    extraMinutes: mine ? store.extraMinutes : 0,
    waited,
    remaining,
    suggestCall: phase === 'arrived' && waited >= CALL_SUGGEST_AFTER_S,
    notify: () => orderId && onArrivedNotify(orderId, stage),
    simulateComing: store.customerComing,
    simulateNeedsTime: store.customerNeedsTime,
  };
}

export type HandoffState = ReturnType<typeof useHandoff>;
