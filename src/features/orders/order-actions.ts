import { router } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { CalendarClock, CircleAlert, DoorOpen, PackageOpen, ReceiptText, ShieldCheck, XCircle } from 'lucide-react-native';

import type { Order } from '@/services';

import { canCancel, canClaim, canReschedule, canReturn, isLive } from './order-rules';

export type OrderAction = { key: string; label: string; subtitle: string; icon: LucideIcon; onPress: () => void; destructive?: boolean };

export function orderActions(order: Order, opts: { receipt?: boolean } = {}): OrderAction[] {
  const params = { id: order.id };
  const active = isLive(order.status) || canCancel(order);
  const all: (OrderAction | false)[] = [
    active && {
      key: 'instructions',
      label: 'Delivery instructions',
      subtitle: 'Gate code, leave at door, notes',
      icon: DoorOpen,
      onPress: () => router.push({ pathname: '/orders/instructions/[id]', params }),
    },
    canReschedule(order) && {
      key: 'reschedule',
      label: 'Reschedule delivery',
      subtitle: 'Pick a new day and time window',
      icon: CalendarClock,
      onPress: () => router.push({ pathname: '/orders/reschedule/[id]', params }),
    },
    !!opts.receipt && { key: 'receipt', label: 'Receipt', subtitle: 'Price breakdown and payment', icon: ReceiptText, onPress: () => router.push({ pathname: '/orders/receipt/[id]', params }) },
    canReturn(order) && {
      key: 'return',
      label: 'Return or exchange',
      subtitle: 'Free pickup within 14 days',
      icon: PackageOpen,
      onPress: () => router.push({ pathname: '/orders/return/[id]', params }),
    },
    canClaim(order) && {
      key: 'claim',
      label: 'File an insurance claim',
      subtitle: 'Damaged, lost or missing items',
      icon: ShieldCheck,
      onPress: () => router.push({ pathname: '/orders/claim/[id]', params }),
    },
    { key: 'report', label: 'Report a problem', subtitle: 'We usually reply within minutes', icon: CircleAlert, onPress: () => router.push({ pathname: '/report/[id]', params }) },
    canCancel(order) && {
      key: 'cancel',
      label: 'Cancel order',
      subtitle: 'Free until a courier is on the way',
      icon: XCircle,
      destructive: true,
      onPress: () => router.push({ pathname: '/cancel/[id]', params }),
    },
  ];
  return all.filter((a): a is OrderAction => !!a);
}
