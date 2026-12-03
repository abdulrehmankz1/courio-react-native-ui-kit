import { router } from 'expo-router';
import { Navigation, Repeat, Star } from 'lucide-react-native';
import { View } from 'react-native';

import { ARRIVED_LABEL, CourierCard, OrderStatusTag, RouteStops, SectionHeader, Timeline } from '@/components';
import { Button, ButtonSkeleton, Card, ListGroup, ListRow, ProgressBar, Screen, Text, useLtrRun, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { formatDate, formatDistance, formatMoney, formatPhone, formatTime, minutesAfter, ORDER_STATUS_LABEL, type Tracking } from '@/services';

import { OrderAsync } from './components/OrderAsync';
import { useRouteId, useTrackingData } from './hooks';
import { orderActions } from './order-actions';
import { canRate, isLive, timelineSteps } from './order-rules';
import { useTripSnapshot } from '../tracking/hooks/use-live-progress';

const SIZE_LABEL = { S: 'Small', M: 'Medium', L: 'Large', XL: 'Extra large' } as const;

function headline({ order, etaMinutes }: Tracking, arrived: boolean) {
  if (arrived) return 'Your courier is at the door';
  if (order.status === 'delivered') return `Delivered ${formatDate(order.eta, { weekday: true })}`;
  if (order.status === 'returned') return `Returned ${formatDate(order.eta)}`;
  if (order.status === 'cancelled') return 'Order cancelled';
  if (order.status === 'scheduled') return `Pickup ${formatDate(order.eta, { weekday: true, time: true })}`;
  if (order.status === 'finding') return 'Matching a courier';
  // A live ETA is counted from now, like the tracking island, not the fixture's fixed clock time.
  const at = isLive(order.status) ? minutesAfter(etaMinutes) : order.eta;
  return etaMinutes < 90 ? `Arriving ${formatTime(at)}` : `Arriving ${formatDate(at, { time: true })}`;
}

function Journey({ data }: { data: Tracking }) {
  const { spacing } = useTheme();
  const steps = timelineSteps(data.order);
  return (
    <View style={{ gap: spacing.md }}>
      <SectionHeader title="Journey" subtitle={`${formatDistance(data.order.distanceKm)} · ${data.order.international ? 'International' : 'Same city'}`} />
      <Card>
        <Timeline steps={steps} animateOnMount />
      </Card>
    </View>
  );
}

function Detail({ data }: { data: Tracking }) {
  const { spacing } = useTheme();
  const { order, courier } = data;
  const live = isLive(order.status);
  const ltr = useLtrRun();
  // Same simulated journey as live tracking, so both screens agree on where the courier is.
  const trip = useTripSnapshot(order.id, data.progress, data.etaMinutes, live && !!courier);
  const params = { id: order.id };
  return (
    <>
      <StaggerItem index={0} style={{ gap: spacing.sm }}>
        <OrderStatusTag status={order.status} arrived={trip.arrived} />
        <Text variant="title1">{headline({ ...data, etaMinutes: trip.etaMinutes }, trip.arrived)}</Text>
        <Text variant="body" color="textMuted">
          {order.package.description}
        </Text>
        {live ? <ProgressBar value={trip.progress} accessibilityLabel={`${trip.arrived ? ARRIVED_LABEL : ORDER_STATUS_LABEL[order.status]}, ${Math.round(trip.progress * 100)} percent`} /> : null}
      </StaggerItem>
      {courier ? (
        <StaggerItem index={1}>
          <Card>
            <CourierCard
              courier={courier}

              onPress={() => router.push({ pathname: '/courier/[id]', params: { id: courier.id, order: order.id } })}
              onChat={live ? () => router.push({ pathname: '/chat/[id]', params }) : undefined}
              onCall={live ? () => router.push({ pathname: '/call/[id]', params }) : undefined}
            />
          </Card>
        </StaggerItem>
      ) : null}
      <StaggerItem index={2}>
        <Journey data={data} />
      </StaggerItem>
      <StaggerItem index={3}>
        <Card>
          <RouteStops
            from={order.pickup.line1}
            fromCaption={`${order.pickup.area}, ${order.pickup.city} · ${order.pickup.contactName}`}
            to={order.drop.line1}
            toCaption={`${order.drop.area}, ${order.drop.city} · ${order.recipient.name}`}
          />
        </Card>
      </StaggerItem>
      <StaggerItem index={4}>
        <ListGroup title="Parcel">
          <ListRow title="Size" value={`${SIZE_LABEL[order.package.size]} · ${order.package.weightKg} kg`} />
          <ListRow title="Handling" value={order.package.fragile ? 'Fragile, upright' : 'Standard'} />
        </ListGroup>
      </StaggerItem>
      <StaggerItem index={5}>
        <ListGroup title="Recipient">
          <ListRow title={order.recipient.name} subtitle={formatPhone(order.recipient.phone)} />
          {order.recipient.note ? <ListRow title="Note for courier" subtitle={order.recipient.note} /> : null}
        </ListGroup>
      </StaggerItem>
      <StaggerItem index={6}>
        <ListGroup title="Payment">
          <ListRow title={order.status === 'cancelled' ? 'Refunded' : 'Total paid'} value={formatMoney(order.total)} onPress={() => router.push({ pathname: '/orders/receipt/[id]', params })} />
        </ListGroup>
      </StaggerItem>
      <StaggerItem index={7}>
        <ListGroup title="Manage">
          {orderActions(order).map((a) => (
            <ListRow key={a.key} title={a.label} subtitle={a.subtitle} icon={a.icon} destructive={a.destructive} onPress={a.onPress} />
          ))}
        </ListGroup>
      </StaggerItem>
      <Text variant="footnote" color="textSubtle" align="center">
        Booked {formatDate(order.createdAt, { year: true, time: true })} · {ltr(order.code)}
      </Text>
    </>
  );
}

function footerFor(data: Tracking) {
  const { order, courier } = data;
  const params = { id: order.id };
  if (isLive(order.status) || order.status === 'finding') {
    return <Button label="Track live" leftIcon={Navigation} onPress={() => router.push({ pathname: '/track/[id]', params })} />;
  }
  if (canRate(order) && courier) {
    return <Button label={`Rate ${courier.name.split(' ')[0]}`} leftIcon={Star} onPress={() => router.push({ pathname: '/rate/[id]', params })} />;
  }
  if (order.status === 'scheduled') return null;
  return <Button label="Book again" variant="secondary" leftIcon={Repeat} onPress={() => router.push('/send')} />;
}

export function OrderDetailScreen() {
  const id = useRouteId();
  const state = useTrackingData(id);
  return (
    <Screen
      header={{ title: state.data?.order.code ?? 'Order', back: true }}
      footer={state.data ? footerFor(state.data) : state.loading ? <ButtonSkeleton /> : undefined}
      gap="xl"
    >
      <OrderAsync state={state}>{(data) => <Detail data={data} />}</OrderAsync>
    </Screen>
  );
}
