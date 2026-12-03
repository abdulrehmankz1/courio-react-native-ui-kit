import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { feedback } from '@/audio';
import { toast } from '@/design-system';
import { haptic } from '@/motion';
import type { OrderStatus } from '@/services';
import { isLiveHandoff, isSameHandoff, useHandoffStore, type HandoffStage } from '@/store';

import { useOrderActivityStore } from '../../orders/store';

export const NEED_TIME_MIN = 2;

export const handoffStageFor = (status: OrderStatus): HandoffStage => (status === 'scheduled' || status === 'finding' || status === 'assigned' ? 'pickup' : 'dropoff');

export type ArrivalCallbacks = { onArrived?: () => void; onComing?: () => void };

// Single call sites for arrival side effects: haptic plus the arrival sounds.
export const arrivalEffects: Required<ArrivalCallbacks> = {
  onArrived: () => feedback.courierArrived(),
  onComing: () => feedback.customerComing(),
};

export function useArrivalHandoff({ orderId, status, arrived }: { orderId: string; status: OrderStatus; arrived: boolean }, callbacks: ArrivalCallbacks = {}) {
  const stage = handoffStageFor(status);
  const state = useHandoffStore(useShallow((s) => ({ orderId: s.orderId, stage: s.stage, phase: s.phase, arrivedAt: s.arrivedAt, extraMinutes: s.extraMinutes })));
  const latest = useRef(callbacks);
  useEffect(() => {
    latest.current = callbacks;
  });

  useEffect(() => {
    if (!arrived) return;
    const s = useHandoffStore.getState();
    if ((s.orderId === orderId && isLiveHandoff(s.phase)) || (isSameHandoff(s, orderId, stage) && s.phase !== 'idle')) return;
    if (s.phase === 'completed') s.reset();
    useHandoffStore.getState().courierArrived(orderId, stage);
  }, [arrived, orderId, stage]);

  const mine = state.orderId === orderId;

  // Also covers an arrival the rider announced first; the store makes sure it sounds once.
  useEffect(() => {
    if (!mine || state.phase !== 'arrived') return;
    if (useHandoffStore.getState().announce()) (latest.current.onArrived ?? arrivalEffects.onArrived)();
  }, [mine, state.phase, state.arrivedAt]);
  const active = mine && (state.phase === 'arrived' || state.phase === 'coming' || state.phase === 'needsTime');

  const coming = () => {
    useHandoffStore.getState().customerComing();
    (latest.current.onComing ?? arrivalEffects.onComing)();
  };
  const needTime = () => {
    haptic('selection');
    useHandoffStore.getState().customerNeedsTime(NEED_TIME_MIN);
  };
  const handedOver = () => {
    const handoffStage = useHandoffStore.getState().stage;
    useHandoffStore.getState().complete();
    haptic('success');
    if (handoffStage === 'dropoff') {
      router.replace({ pathname: '/delivered/[id]', params: { id: orderId } });
      useOrderActivityStore.getState().patch(orderId, { status: 'delivered' });
    } else {
      useOrderActivityStore.getState().patch(orderId, { status: 'picked_up' });
      toast.success('Parcel handed over', 'Your courier is on the way to the drop-off.');
    }
  };

  return { ...state, stage: mine ? state.stage : stage, active, coming, needTime, handedOver };
}

export type ArrivalHandoff = ReturnType<typeof useArrivalHandoff>;
