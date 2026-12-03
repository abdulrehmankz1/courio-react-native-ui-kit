import { router } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';

import { EmptyState } from '@/design-system';
import type { Order } from '@/services';

import { blockedReason, type OrderAction } from '../order-rules';

const TITLE: Record<OrderAction, string> = {
  return: "This order can't be returned yet",
  claim: "A claim isn't available yet",
  rate: "This delivery can't be rated",
  tip: "Tipping isn't available",
  reschedule: "This delivery can't be rescheduled",
};

export function OrderBlocked({ action, order }: { action: OrderAction; order: Order }) {
  return (
    <EmptyState
      icon={CircleAlert}
      title={TITLE[action]}
      message={blockedReason(action, order)}
      action={{ label: 'View order', onPress: () => router.dismissTo({ pathname: '/orders/[id]', params: { id: order.id } }) }}
    />
  );
}
