import { useCallback, useState } from 'react';

import { createOrder, type Booking } from '@/services';
import { useCurrency, useSendDraftStore } from '@/store';

import { useOrderActivityStore } from '../orders/store';
import { orderInputFromDraft } from './send-logic';
import { seedDemoDraft } from './use-demo-draft';

// Books the current draft once; the created order is what tracking opens.
export function useBooking() {
  const currency = useCurrency();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [failed, setFailed] = useState(false);

  const book = useCallback(async () => {
    setFailed(false);
    await seedDemoDraft();
    const input = orderInputFromDraft(useSendDraftStore.getState(), currency);
    try {
      if (!input) throw new Error('Incomplete draft');
      const result = await createOrder(input);
      setBooking(result);
      return result;
    } catch {
      setFailed(true);
      return null;
    }
  }, [currency]);

  const cancel = useCallback(() => {
    if (booking) useOrderActivityStore.getState().patch(booking.order.id, { status: 'cancelled', cancelReason: 'Cancelled while finding a courier' });
  }, [booking]);

  return { booking, failed, book, cancel };
}
