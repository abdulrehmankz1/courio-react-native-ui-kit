import { useEffect } from 'react';

import { getAddresses } from '@/services';
import { useSendDraftStore } from '@/store';

// Steps opened directly (deep link, kit gallery) start from a believable draft instead of empty sections.
export async function seedDemoDraft() {
  const s = useSendDraftStore.getState();
  if (s.pickup && s.drop) return;
  const list = await getAddresses();
  const current = useSendDraftStore.getState();
  const pickup = current.pickup ?? list.find((a) => a.isDefault) ?? list[0];
  const drop = current.drop ?? list.find((a) => a.id !== pickup?.id && a.kind === 'work') ?? list.find((a) => a.id !== pickup?.id);
  if (!pickup || !drop) return;
  current.setPickup(pickup);
  current.setDrop(drop);
  if (!current.recipient.name) current.setRecipient({ name: drop.contactName, phone: drop.phone });
  if (!current.package.description.trim()) current.setPackage({ description: 'Signed contracts' });
}

export function useDemoDraft(enabled: boolean) {
  useEffect(() => {
    if (enabled) seedDemoDraft();
  }, [enabled]);
}
