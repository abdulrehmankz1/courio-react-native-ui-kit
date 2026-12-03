import { router } from 'expo-router';
import { PackageCheck } from 'lucide-react-native';
import { View } from 'react-native';

import { appLink, OrderStatusTag } from '@/components';
import { Button, ProgressBar, Text, useTheme } from '@/design-system';
import { formatDate, formatDistance, formatTime, minutesAfter, type Order } from '@/services';

import { isLive } from '../../orders/order-rules';

export const trackingLink = (order: Order) => appLink(`/track/${order.id}`);

export const trackingShareText = (order: Order) => `Follow my Courio delivery ${order.code} live. Arriving around ${formatTime(order.eta)}.\n${trackingLink(order)}`;

export type EtaSummaryProps = { order: Order; progress: number; etaMinutes: number; arrived: boolean; courierName?: string; guest?: boolean };

// A number with its unit stays one left-to-right run, so RTL never splits "10 min · 2:24 AM".
function Big({ value, unit }: { value: string; unit?: string }) {
  const { spacing } = useTheme();
  const run = !!unit;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs, ...(run && { direction: 'ltr', alignSelf: 'flex-start' }) }}>
      <Text variant="largeTitle" tabular ltr={run}>
        {value}
      </Text>
      {unit ? (
        <Text variant="headline" color="textMuted" ltr>
          {unit}
        </Text>
      ) : null}
    </View>
  );
}

export function EtaSummary({ order, progress, etaMinutes, arrived, courierName, guest = false }: EtaSummaryProps) {
  const { spacing } = useTheme();
  const params = { id: order.id };
  const live = isLive(order.status);
  const delivered = order.status === 'delivered';
  const first = courierName?.split(' ')[0];

  let eyebrow = 'Arriving in';
  let big = <Big value={String(etaMinutes)} unit={`min · ${formatTime(minutesAfter(etaMinutes))}`} />;
  let caption = `${formatDistance(order.distanceKm * (1 - progress))} to go · ${order.drop.area}`;
  if (arrived && !delivered) {
    eyebrow = 'Arrived';
    big = <Big value={`${first ?? 'Courier'} is here`} />;
    caption = `Meet at ${order.drop.line1} and sign to confirm`;
  } else if (delivered) {
    eyebrow = 'Delivered';
    big = <Big value={formatTime(order.eta)} unit={formatDate(order.eta)} />;
    caption = `Handed to ${order.recipient.name} at ${order.drop.line1}`;
  } else if (!live) {
    eyebrow = order.status === 'finding' ? 'Matching a courier' : 'Scheduled pickup';
    big = <Big value={formatTime(order.eta)} unit={formatDate(order.eta, { weekday: true })} />;
    caption = order.status === 'finding' ? 'Nearby couriers are reviewing your request' : `${order.pickup.line1}, ${order.pickup.city}`;
  }

  return (
    <View style={{ paddingHorizontal: spacing.xl, gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.md }}>
        <View style={{ flex: 1 }} accessible accessibilityLiveRegion="polite" accessibilityLabel={`${eyebrow}. ${caption}`}>
          <Text variant="overline" color="primary" uppercase>
            {eyebrow}
          </Text>
          {big}
          <Text variant="subhead" color="textMuted" numberOfLines={2}>
            {caption}
          </Text>
        </View>
        <OrderStatusTag status={arrived && !delivered ? 'out_for_delivery' : order.status} />
      </View>
      {live && !arrived ? <ProgressBar value={progress} height={6} accessibilityLabel={`Delivery ${Math.round(progress * 100)} percent complete`} /> : null}
      {arrived && !delivered && !guest ? <Button label="Confirm delivery" leftIcon={PackageCheck} onPress={() => router.push({ pathname: '/proof/[id]', params })} /> : null}
      {order.status === 'finding' && !guest ? <Button label="View courier search" variant="secondary" onPress={() => router.push('/send/finding')} /> : null}
      {delivered && !guest ? (
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button label="Proof" variant="outline" fullWidth={false} style={{ flex: 1 }} onPress={() => router.push({ pathname: '/proof/[id]', params })} />
          <Button label="Rate delivery" fullWidth={false} style={{ flex: 1 }} onPress={() => router.push({ pathname: '/rate/[id]', params })} />
        </View>
      ) : null}
    </View>
  );
}
