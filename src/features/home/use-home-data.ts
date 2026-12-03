import { useInbox } from '@/features/discovery/use-inbox';
import { useProfile } from '@/features/profile/use-profile';
import { useCurrency } from '@/store';
import { ACTIVE_ORDER_ID, ACTIVE_STATUSES, getAddresses, getOrders, getPromos, getServices, getTracking, getWallet, useService } from '@/services';

const loadRecent = async () => (await getOrders()).filter((o) => !ACTIVE_STATUSES.includes(o.status)).slice(0, 3);

export function useHomeData() {
  const profile = useProfile();
  const user = profile.state;
  const wallet = useService(getWallet, []);
  const currency = useCurrency();
  const promos = useService(() => getPromos(currency), [currency]);
  const services = useService(getServices, []);
  const tracking = useService(() => getTracking(ACTIVE_ORDER_ID), []);
  const recent = useService(loadRecent, []);
  const inbox = useInbox();
  const notifications = inbox.state;
  const addresses = useService(getAddresses, []);
  const all = [user, wallet, promos, services, tracking, recent, notifications, addresses];
  const refreshing = all.some((s) => s.loading && s.data !== undefined);
  const refresh = () => all.forEach((s) => s.refetch());
  const { unread } = inbox;
  const home = addresses.data?.find((a) => a.isDefault);
  return { user, me: profile.user, home, wallet, promos, services, tracking, recent, unread, refreshing, refresh };
}
