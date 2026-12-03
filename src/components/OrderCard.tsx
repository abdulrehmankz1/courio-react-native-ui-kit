import { View } from 'react-native';

import { Card, Divider, PROGRESS_BAR_HEIGHT, ProgressBar, Skeleton, SkeletonLine, Tag, TagSkeleton, Text, useTextMetrics, useTheme, type Tone } from '@/design-system';
import { ACTIVE_STATUSES, formatMoney, formatRelative, formatTime, ORDER_STATUS_LABEL, type Order, type OrderStatus } from '@/services';

const STATUS_TONE: Record<OrderStatus, Tone> = {
  draft: 'neutral',
  scheduled: 'info',
  finding: 'warning',
  assigned: 'info',
  picked_up: 'primary',
  in_transit: 'primary',
  out_for_delivery: 'primary',
  delivered: 'success',
  cancelled: 'danger',
  returned: 'neutral',
};

export const ARRIVED_LABEL = 'At your door';

// `arrived`: the live trip reached the drop-off, matching the tracking screen's "is here".
export function OrderStatusTag({ status, arrived }: { status: OrderStatus; arrived?: boolean }) {
  return arrived ? <Tag label={ARRIVED_LABEL} tone="success" /> : <Tag label={ORDER_STATUS_LABEL[status]} tone={STATUS_TONE[status]} />;
}

const DOT = 12;
const LINK_GAP = 3;

function StopDot({ filled }: { filled?: boolean }) {
  const { colors } = useTheme();
  return <View style={{ width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 3, borderColor: colors.primaryStrong, backgroundColor: filled ? colors.primaryStrong : colors.surface }} />;
}

function Stop({ title, caption, filled, first }: { title: string; caption?: string; filled?: boolean; first?: boolean }) {
  const { colors, spacing } = useTheme();
  const metrics = useTextMetrics('callout', 'semibold');
  const dotTop = (metrics.lineBox - DOT) / 2 + metrics.iconOffset;
  const link = { width: 2, borderRadius: 1, backgroundColor: colors.line } as const;
  return (
    <View style={{ flexDirection: 'row', gap: spacing.md }}>
      <View style={{ width: DOT, alignItems: 'center' }}>
        {first ? <View style={{ height: dotTop }} /> : <View style={[link, { height: Math.max(0, dotTop - LINK_GAP), marginBottom: LINK_GAP }]} />}
        <StopDot filled={filled} />
        {first ? <View style={[link, { flex: 1, marginTop: LINK_GAP, marginBottom: -spacing.md }]} /> : null}
      </View>
      <View style={{ flex: 1, paddingBottom: first ? spacing.md : 0 }}>
        <Text variant="callout" weight="semibold" numberOfLines={2}>
          {title}
        </Text>
        {caption ? (
          <Text variant="footnote" color="textMuted" numberOfLines={1}>
            {caption}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export function RouteStops({ from, to, fromCaption, toCaption }: { from: string; to: string; fromCaption?: string; toCaption?: string }) {
  return (
    <View>
      <Stop first title={from} caption={fromCaption} />
      <Stop filled title={to} caption={toCaption} />
    </View>
  );
}

export type OrderCardProps = { order: Order; onPress: () => void; variant?: 'default' | 'active' };

export function OrderCard({ order, onPress, variant = 'default' }: OrderCardProps) {
  const { spacing } = useTheme();
  const active = ACTIVE_STATUSES.includes(order.status);
  return (
    <Card onPress={onPress} accessibilityLabel={`Order ${order.code}, ${ORDER_STATUS_LABEL[order.status]}`} variant={variant === 'active' ? 'peach' : 'elevated'}>
      <View style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
          <View style={{ gap: 2 }}>
            <Text variant="overline" color="textSubtle" uppercase ltr>
              {order.code}
            </Text>
            <Text variant="footnote" color="textMuted">
              {active ? `Arrives ${formatTime(order.eta)}` : formatRelative(order.createdAt)}
            </Text>
          </View>
          <OrderStatusTag status={order.status} />
        </View>
        <RouteStops from={order.pickup.line1} fromCaption={order.pickup.area} to={order.drop.line1} toCaption={order.drop.area} />
        {active && order.progress > 0 ? <ProgressBar value={order.progress} accessibilityLabel="Delivery progress" /> : null}
        <Divider />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
          <Text variant="subhead" color="textMuted" numberOfLines={1} style={{ flex: 1 }}>
            {order.package.description}
          </Text>
          <Text variant="bodyStrong" tabular>
            {formatMoney(order.total)}
          </Text>
        </View>
      </View>
    </Card>
  );
}

// Loading twin of RouteStops: same dot column and callout/footnote lines.
export function RouteStopsSkeleton() {
  const { spacing } = useTheme();
  const metrics = useTextMetrics('callout', 'semibold');
  const dotTop = (metrics.lineBox - DOT) / 2 + metrics.iconOffset;
  return (
    <View>
      {[0, 1].map((i) => (
        <View key={i} style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ width: DOT, paddingTop: dotTop }}>
            <Skeleton circle={DOT} />
          </View>
          <View style={{ flex: 1, paddingBottom: i === 0 ? spacing.md : 0 }}>
            <SkeletonLine variant="callout" width="70%" />
            <SkeletonLine variant="footnote" width="40%" />
          </View>
        </View>
      ))}
    </View>
  );
}

// Loading twin of OrderCard: header, route, divider and footer line for line.
// A live card shows the progress bar, so its twin reserves the same bar.
export function OrderCardSkeleton({ variant = 'default', progress = variant === 'active' }: { variant?: OrderCardProps['variant']; progress?: boolean }) {
  const { spacing } = useTheme();
  return (
    <Card variant={variant === 'active' ? 'peach' : 'elevated'}>
      <View style={{ gap: spacing.md }} testID="order-card-skeleton">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
          <View style={{ gap: 2, flex: 1 }}>
            <SkeletonLine variant="overline" width={80} />
            <SkeletonLine variant="footnote" width={110} />
          </View>
          <TagSkeleton width={88} />
        </View>
        <RouteStopsSkeleton />
        {progress ? <Skeleton height={PROGRESS_BAR_HEIGHT} radius="pill" testID="order-card-skeleton-progress" /> : null}
        <Divider />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <SkeletonLine variant="subhead" width="60%" />
          </View>
          <SkeletonLine variant="bodyStrong" width={60} />
        </View>
      </View>
    </Card>
  );
}
