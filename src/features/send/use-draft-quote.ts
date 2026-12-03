import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useCurrency, useSendDraftStore, type SendDraft } from '@/store';

import { draftQuote } from './send-logic';

export function useDraft(): SendDraft {
  return useSendDraftStore(
    useShallow((s) => ({
      service: s.service,
      pickup: s.pickup,
      drop: s.drop,
      stops: s.stops,
      package: s.package,
      vehicleId: s.vehicleId,
      schedule: s.schedule,
      recipient: s.recipient,
      extras: s.extras,
      paymentMethodId: s.paymentMethodId,
      international: s.international,
    })),
  );
}

export function useDraftQuote() {
  const draft = useDraft();
  const currency = useCurrency();
  return useMemo(() => draftQuote(draft, currency), [draft, currency]);
}
