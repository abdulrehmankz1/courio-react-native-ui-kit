import { cue } from '@/audio';
import type { RideRequest } from '@/services';
import { useHandoffStore, type HandoffStage } from '@/store';

export const handoffKeyOf = (request: Pick<RideRequest, 'id' | 'orderId'> | undefined) => request?.orderId ?? request?.id;

// The rider hears a "sent" cue; the arrival chime belongs to the customer's phone.
export function onArrivedNotify(orderId: string, stage: HandoffStage) {
  const s = useHandoffStore.getState();
  if (s.phase === 'completed') s.reset();
  useHandoffStore.getState().courierArrived(orderId, stage);
  cue('message-sent', 'medium');
}

export function onCustomerComing() {
  cue('customer-coming', 'success');
}

export function onCustomerNeedsTime(_minutes: number) {
  cue('notify', 'warning');
}
