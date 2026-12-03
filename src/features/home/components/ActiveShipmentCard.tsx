import { router } from 'expo-router';
import { ArrowRight, Star } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { OrderStatusTag } from '@/components';
import { Avatar, Button, ButtonSkeleton, Card, CTA_EMPHASIS, IconLabel, Skeleton, SkeletonLine, TagSkeleton, Text, useIsRTL, useLtrRun, useTheme } from '@/design-system';
import { CourierMarker } from '@/illustrations';
import { springs, usePulse, useReduceMotion } from '@/motion';
import { formatDuration, type Tracking } from '@/services';

const MARKER = 34;

function LiveDot() {
  const { colors } = useTheme();
  const t = usePulse(true, 1600);
  const ring = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 1], [0.5, 0]), transform: [{ scale: interpolate(t.value, [0, 1], [1, 2.6]) }] }));
  return (
    <View style={{ width: 8, height: 8, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: colors.success }, ring]} />
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.success }} />
    </View>
  );
}

function RouteProgress({ value, from, to }: { value: number; from: string; to: string }) {
  const { colors, spacing, illustration } = useTheme();
  const reduce = useReduceMotion();
  const [width, setWidth] = useState(0);
  const p = useSharedValue(reduce ? value : 0);
  useEffect(() => {
    p.set(reduce ? value : withDelay(250, withSpring(value, springs.gentle)));
  }, [p, reduce, value]);
  const dir = useIsRTL() ? -1 : 1;
  const fill = useAnimatedStyle(() => ({ width: p.value * width }));
  const marker = useAnimatedStyle(() => ({ transform: [{ translateX: (p.value * width - MARKER / 2) * dir }, { rotate: '90deg' }] }));
  return (
    <View style={{ gap: spacing.sm }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }} accessibilityLabel="Delivery progress">
      <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} style={{ height: MARKER, justifyContent: 'center' }}>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: colors.sunken }} />
        <Animated.View style={[{ position: 'absolute', start: 0, height: 4, borderRadius: 2, backgroundColor: colors.primaryStrong }, fill]} />
        <View style={{ position: 'absolute', start: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primaryStrong }} />
        <View style={{ position: 'absolute', end: 0, width: 12, height: 12, borderRadius: 3, borderWidth: 3, borderColor: colors.primaryStrong, backgroundColor: colors.surface }} />
        {width > 0 ? (
          <Animated.View style={[{ position: 'absolute', start: 0, width: MARKER, height: MARKER }, marker]}>
            <CourierMarker size={MARKER} palette={illustration} />
          </Animated.View>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
        <Text variant="caption" color="textMuted" numberOfLines={1} style={{ flex: 1 }}>
          {from}
        </Text>
        <Text variant="caption" color="textMuted" numberOfLines={1} align="right" style={{ flex: 1 }}>
          {to}
        </Text>
      </View>
    </View>
  );
}

export function ActiveShipmentCard({ tracking }: { tracking: Tracking }) {
  const { spacing } = useTheme();
  const ltr = useLtrRun();
  const { order, courier } = tracking;
  const open = () => router.push({ pathname: '/track/[id]', params: { id: order.id } });
  return (
    <Card padding="xl" radius="xl">
      <View style={{ gap: spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <LiveDot />
            <Text variant="overline" color="textMuted" uppercase>
              Live · {ltr(order.code)}
            </Text>
          </View>
          <OrderStatusTag status={order.status} />
        </View>
        <View style={{ gap: 2 }}>
          <Text variant="title2">Arrives in {formatDuration(tracking.etaMinutes)}</Text>
          <Text variant="subhead" color="textMuted" numberOfLines={3}>
            {order.package.description} · {tracking.distanceLeftKm} km left
          </Text>
        </View>
        <RouteProgress value={tracking.progress} from={order.pickup.area} to={order.drop.area} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          {courier ? (
            <>
              <Avatar name={courier.name} size="md" status="online" />
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong" numberOfLines={2}>
                  {courier.name}
                </Text>
                <IconLabel icon={Star} iconColor="warning" variant="footnote" color="textMuted" numberOfLines={3} label={`${courier.rating.toFixed(2)} · ${courier.vehicleName}`} />
              </View>
            </>
          ) : (
            <View style={{ flex: 1 }} />
          )}
          <Button label="Track" accessibilityLabel={`Track ${order.code} live`} size="sm" variant={CTA_EMPHASIS.inline} fullWidth={false} rightIcon={ArrowRight} onPress={open} />
        </View>
      </View>
    </Card>
  );
}

export function ActiveShipmentCardSkeleton() {
  const { spacing, layout } = useTheme();
  return (
    <Card padding="xl" radius="xl">
      <View style={{ gap: spacing.lg }} testID="active-shipment-skeleton">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <SkeletonLine variant="overline" width={150} />
          <TagSkeleton width={88} />
        </View>
        <View style={{ gap: 2 }}>
          <SkeletonLine variant="title2" width="65%" />
          <SkeletonLine variant="subhead" width="85%" />
        </View>
        <View style={{ gap: spacing.sm }}>
          <View style={{ height: MARKER, justifyContent: 'center' }}>
            <Skeleton height={4} radius="pill" />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <SkeletonLine variant="caption" width={60} />
            <SkeletonLine variant="caption" width={80} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Skeleton circle={layout.avatarSize.md} />
          <View style={{ flex: 1 }}>
            <SkeletonLine variant="bodyStrong" width="55%" />
            <SkeletonLine variant="footnote" width="75%" />
          </View>
          <ButtonSkeleton size="sm" width={96} />
        </View>
      </View>
    </Card>
  );
}
