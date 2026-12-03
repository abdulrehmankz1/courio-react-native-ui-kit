import { router } from 'expo-router';
import { Camera } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { View, type HostInstance } from 'react-native';

import { useScreenHeadingFocus } from '@/accessibility';
import { feedback } from '@/audio';
import { ConfettiBurst, DrawnCheck, StarRating } from '@/components';
import { Avatar, Button, ButtonSkeleton, Card, Screen, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { ParcelBox } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { formatDistance, formatTime, type Tracking } from '@/services';

import { OrderAsync } from '../orders/components/OrderAsync';
import { useRouteId, useTrackingData } from '../orders/hooks';
import { nbsp } from './format';

const CHECK_DELAY = 420;
const ART = 200;

function Delivered({ data }: { data: Tracking }) {
  const { spacing, illustration } = useTheme();
  const { order, courier } = data;
  const first = courier?.name.split(' ')[0];
  const heading = useRef<HostInstance>(null);
  useScreenHeadingFocus(heading);

  useEffect(() => {
    const t = setTimeout(() => feedback.delivered(), CHECK_DELAY + 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xxl }}>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <ConfettiBurst burst delay={CHECK_DELAY + 520} />
          <StaggerItem index={0} preset="zoom">
            <ParcelBox variant="large" size={ART} palette={illustration} accessibilityLabel="Delivered parcel" />
          </StaggerItem>
          <View style={{ position: 'absolute', end: -spacing.xs, bottom: spacing.lg }}>
            <DrawnCheck size={76} delay={CHECK_DELAY} />
          </View>
        </View>
        <StaggerItem index={3} style={{ alignItems: 'center', gap: spacing.sm }}>
          <Text ref={heading} variant="title1" align="center">
            Delivered
          </Text>
          <Text variant="body" color="textMuted" align="center" style={{ maxWidth: 320 }}>
            {order.recipient.name} received {order.code} at {nbsp(formatTime(order.eta))}, {nbsp(formatDistance(order.distanceKm))} from {order.pickup.area}.
          </Text>
        </StaggerItem>
        {courier ? (
          <StaggerItem index={4} style={{ alignSelf: 'stretch' }}>
            <Card variant="outlined">
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <Avatar name={courier.name} uri={courier.avatarUrl} size="md" />
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong">How did {first} do?</Text>
                  <Text variant="subhead" color="textMuted">
                    Tap a star to rate and add a tip.
                  </Text>
                </View>
              </View>
              <View style={{ marginTop: spacing.sm }}>
                <StarRating value={0} size={34} onChange={(n) => router.replace({ pathname: '/rate/[id]', params: { id: order.id, stars: String(n) } })} />
              </View>
            </Card>
          </StaggerItem>
        ) : null}
      </View>
      <StaggerItem index={5} style={{ gap: spacing.sm }}>
        <Button label="View proof of delivery" variant={courier ? 'secondary' : 'primary'} leftIcon={Camera} onPress={() => router.replace({ pathname: '/proof/[id]', params: { id: order.id, view: '1' } })} />
        <Button label="Back to home" variant="ghost" onPress={() => router.replace('/home')} />
      </StaggerItem>
    </>
  );
}

// Mirrors Delivered: centred art, heading and copy, the rate card and the two buttons.
function DeliveredSkeleton() {
  const { spacing, radius, layout } = useTheme();
  return (
    <>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xxl }} accessibilityLabel="Loading delivery" accessibilityRole="progressbar">
        <Skeleton width={ART} height={ART} radius={radius.xl} />
        <View style={{ alignItems: 'center', gap: spacing.sm, alignSelf: 'stretch' }}>
          <SkeletonLine variant="title1" width={140} align="center" />
          <View style={{ width: '85%', maxWidth: 320 }}>
            <SkeletonLine variant="body" lines={2} lastWidth="70%" align="center" />
          </View>
        </View>
        <View style={{ alignSelf: 'stretch' }}>
          <Card variant="outlined">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Skeleton circle={layout.avatarSize.md} />
              <View style={{ flex: 1 }}>
                <SkeletonLine variant="bodyStrong" width="55%" />
                <SkeletonLine variant="subhead" width="75%" />
              </View>
            </View>
            <View style={{ marginTop: spacing.sm }}>
              <StarRating value={0} size={34} onChange={() => undefined} />
            </View>
          </Card>
        </View>
      </View>
      <View style={{ gap: spacing.sm }}>
        <ButtonSkeleton />
        <ButtonSkeleton />
      </View>
    </>
  );
}

export function DeliveredScreen() {
  const state = useTrackingData(useRouteId());
  return (
    <Screen background="hero" scroll={false} header={false} gap="lg">
      <OrderAsync state={state} skeleton={<DeliveredSkeleton />}>{(data) => <Delivered data={data} />}</OrderAsync>
    </Screen>
  );
}
