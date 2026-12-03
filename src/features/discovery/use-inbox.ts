import { getNotifications, markNotificationsRead, useService } from '@/services';
import { applyInbox, useCurrency, useInboxStore } from '@/store';

// The notifications list with this device's read and dismissed state applied, plus its unread count.
export function useInbox() {
  const currency = useCurrency();
  const state = useService(() => getNotifications(currency), [currency]);
  const readIds = useInboxStore((s) => s.readIds);
  const dismissedIds = useInboxStore((s) => s.dismissedIds);
  const data = state.data ? applyInbox(state.data, { readIds, dismissedIds }) : undefined;
  const markRead = (ids: string[]) => {
    if (!ids.length) return;
    useInboxStore.getState().markRead(ids);
    markNotificationsRead(ids).catch(() => undefined);
  };
  return { state: { ...state, data }, unread: data?.filter((n) => !n.read).length ?? 0, markRead };
}
