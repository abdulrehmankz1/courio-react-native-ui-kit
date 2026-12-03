import { router } from 'expo-router';
import { Bell, CreditCard, Globe } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncView, OrderCard, SectionHeader, ServiceGrid, Timeline, TransactionRow } from '@/components';
import { Divider, ListGroup, ListRow, Switch, Text, toast, useTheme } from '@/design-system';
import { getOrders, getServices, getTransactions, useService } from '@/services';

import type { ShowcaseSection } from '../types';

function Rows() {
  const [on, setOn] = useState(true);
  return (
    <ListGroup title="Account" footer="ListGroup separates rows with inset dividers.">
      <ListRow title="Payment methods" subtitle="Visa 4821" icon={CreditCard} onPress={() => toast.comingSoon('Payment methods')} />
      <ListRow title="Language" icon={Globe} value="English" onPress={() => toast.comingSoon('Language')} />
      <ListRow title="Alerts" icon={Bell} right={<Switch value={on} onValueChange={setOn} label="Alerts" />} />
      <ListRow title="Delete account" destructive onPress={() => toast.comingSoon('Delete')} />
    </ListGroup>
  );
}

function Headers() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <SectionHeader title="Recent orders" subtitle="Last 30 days" actionLabel="See all" onAction={() => router.push('/orders')} />
      <Divider />
      <Divider label="or" />
      <Text variant="footnote" color="textMuted">
        SectionHeader with an action, then plain and labelled Dividers.
      </Text>
    </View>
  );
}

function Orders() {
  const { spacing } = useTheme();
  const state = useService(() => getOrders(), []);
  return (
    <AsyncView state={state} skeletonCount={2}>
      {(orders) => (
        <View style={{ gap: spacing.md }}>
          {orders.slice(0, 2).map((o, i) => (
            <OrderCard key={o.id} order={o} variant={i === 0 ? 'active' : 'default'} onPress={() => router.push({ pathname: '/orders/[id]', params: { id: o.id } })} />
          ))}
        </View>
      )}
    </AsyncView>
  );
}

function Transactions() {
  const state = useService(getTransactions, []);
  return (
    <AsyncView state={state} skeletonCount={3}>
      {(txs) => (
        <View>
          {txs.slice(0, 3).map((tx) => (
            <TransactionRow key={tx.id} tx={tx} onPress={() => router.push({ pathname: '/wallet/transaction/[id]', params: { id: tx.id } })} />
          ))}
        </View>
      )}
    </AsyncView>
  );
}

function Services() {
  const state = useService(getServices, []);
  return <AsyncView state={state}>{(items) => <ServiceGrid items={items.slice(0, 6)} onPress={(s) => toast.show({ title: s.title })} />}</AsyncView>;
}

function TimelineDemo() {
  return (
    <Timeline
      steps={[
        { id: 'a', title: 'Order placed', description: 'Payment confirmed', time: '9:02', done: true },
        { id: 'b', title: 'Courier assigned', description: 'Sam is heading to pickup', time: '9:06', done: true },
        { id: 'c', title: 'In transit', description: 'Arriving in 8 minutes', time: '9:24', done: false },
        { id: 'd', title: 'Delivered', done: false },
      ]}
    />
  );
}

export const lists: ShowcaseSection = {
  id: 'lists',
  title: 'Lists',
  subtitle: 'Rows, groups and timelines built from fixtures.',
  entries: [
    { id: 'rows', title: 'ListRow and ListGroup', Demo: Rows },
    { id: 'headers', title: 'SectionHeader and Divider', Demo: Headers },
    { id: 'orders', title: 'OrderCard', note: 'Tap to open the order.', Demo: Orders },
    { id: 'tx', title: 'TransactionRow', Demo: Transactions },
    { id: 'services', title: 'ServiceGrid', note: 'Staggered entrance, 2 or 3 columns.', Demo: Services },
    { id: 'timeline', title: 'Timeline', note: 'The fill line animates and the active step pulses.', Demo: TimelineDemo },
  ],
};
