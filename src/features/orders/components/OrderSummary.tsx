import { View } from 'react-native';

import { Card, Skeleton, SkeletonLine, Text, useLtrRun, useTheme } from '@/design-system';
import { ParcelBox } from '@/illustrations';
import { ORDER_STATUS_LABEL, type Order } from '@/services';

const THUMB = 52;

const SIZE = { S: 'small', M: 'medium', L: 'large', XL: 'large' } as const;

export function OrderSummary({ order, caption }: { order: Order; caption?: string }) {
  const { spacing, radius, colors, illustration } = useTheme();
  const ltr = useLtrRun();
  return (
    <Card variant="outlined" padding="md">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ width: THUMB, height: THUMB, borderRadius: radius.md, backgroundColor: colors.peachSoft, alignItems: 'center', justifyContent: 'center' }}>
          <ParcelBox variant={SIZE[order.package.size]} size={48} palette={illustration} accessibilityLabel="" />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="overline" color="textSubtle" uppercase numberOfLines={1}>
            {ltr(order.code)} · {ORDER_STATUS_LABEL[order.status]}
          </Text>
          <Text variant="bodyStrong" numberOfLines={2}>
            {order.package.description}
          </Text>
          <Text variant="footnote" color="textMuted" numberOfLines={2}>
            {caption ?? `${order.pickup.area} → ${order.drop.area}, ${order.drop.city}`}
          </Text>
        </View>
      </View>
    </Card>
  );
}

export function OrderSummarySkeleton() {
  const { spacing, radius } = useTheme();
  return (
    <Card variant="outlined" padding="md">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }} testID="order-summary-skeleton">
        <Skeleton width={THUMB} height={THUMB} radius={radius.md} />
        <View style={{ flex: 1, gap: 2 }}>
          <SkeletonLine variant="overline" width="55%" />
          <SkeletonLine variant="bodyStrong" width="75%" />
          <SkeletonLine variant="footnote" width="60%" />
        </View>
      </View>
    </Card>
  );
}

// A peach notice card with an icon column and two text lines, e.g. the cancellation fee notice.
export function NoticeCardSkeleton({ lines = 2 }: { lines?: number }) {
  const { spacing } = useTheme();
  return (
    <Card variant="peach">
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Skeleton circle={20} />
        <View style={{ flex: 1, gap: 2 }}>
          <SkeletonLine variant="bodyStrong" width="55%" />
          <SkeletonLine variant="subhead" lines={lines} lastWidth="60%" />
        </View>
      </View>
    </Card>
  );
}
