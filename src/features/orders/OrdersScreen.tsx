import { router } from 'expo-router';
import { PackageSearch, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { AsyncView, OrderCard } from '@/components';
import { IconButton, Screen, SegmentedControl, useTheme, type EmptyStateProps } from '@/design-system';
import { EmptyOrders } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { getOrders, useService, type Order, type OrderFilter } from '@/services';

import { OrderListSkeleton } from './components/OrderCardSkeleton';
import { filterOf, isLive } from './order-rules';
import { applyPatch, useOrderActivityStore } from './store';

const FILTERS: { value: OrderFilter; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const openOrder = (order: Order) =>
  isLive(order.status) ? router.push({ pathname: '/track/[id]', params: { id: order.id } }) : router.push({ pathname: '/orders/[id]', params: { id: order.id } });

export function OrdersScreen() {
  const { spacing, illustration } = useTheme();
  const [filter, setFilter] = useState<OrderFilter>('active');
  const state = useService(() => getOrders(), []);
  const patches = useOrderActivityStore((s) => s.patches);
  const all = useMemo(() => state.data?.map((o) => applyPatch(o, patches)), [patches, state.data]);
  const visible = useMemo(() => all?.filter((o) => filterOf(o.status) === filter), [all, filter]);
  const count = (f: OrderFilter) => all?.filter((o) => filterOf(o.status) === f).length;

  const send = { label: 'Send a parcel', onPress: () => router.push('/send') };
  const empty: Record<OrderFilter, EmptyStateProps> = {
    active: { title: 'Nothing on the way', message: 'Book a pickup and follow your courier live from here.', action: send },
    completed: { title: 'No deliveries yet', message: 'Delivered and returned parcels land here with receipts and proof.', action: send },
    cancelled: { title: 'No cancelled orders', message: 'Orders you cancel appear here with their refund status.', action: { label: 'View active orders', onPress: () => setFilter('active') } },
  };

  return (
    <Screen
      header={{
        title: 'Orders',
        variant: 'large',
        back: false,
        right: (
          <View style={{ flexDirection: 'row' }}>
            <IconButton icon={PackageSearch} label="Track a parcel by number" onPress={() => router.push('/track/guest')} />
            <IconButton icon={Search} label="Search orders" onPress={() => router.push('/search')} />
          </View>
        ),
      }}
      refreshing={state.loading && state.data !== undefined}
      onRefresh={state.refetch}
    >
      <SegmentedControl accessibilityLabel="Order status" value={filter} onChange={setFilter} options={FILTERS.map((f) => ({ ...f, count: count(f.value) }))} />
      <AsyncView
        state={{ ...state, data: visible }}
        skeleton={<OrderListSkeleton live={filter === 'active' ? 1 : 0} />}
        isEmpty={(d) => d.length === 0}
        empty={{ ...empty[filter], illustration: <EmptyOrders width={200} palette={illustration} /> }}
      >
        {(list) => (
          <View key={filter} style={{ gap: spacing.md }}>
            {list.map((order, i) => (
              <StaggerItem key={order.id} index={i}>
                <OrderCard order={order} variant={isLive(order.status) ? 'active' : 'default'} onPress={() => openOrder(order)} />
              </StaggerItem>
            ))}
          </View>
        )}
      </AsyncView>
    </Screen>
  );
}
