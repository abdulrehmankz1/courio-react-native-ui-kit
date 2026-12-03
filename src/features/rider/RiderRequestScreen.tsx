import { router } from 'expo-router';
import { Clock, Navigation, Package, Route, Star } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ConfirmAction, useA11y } from '@/accessibility';
import { useLoopingSound } from '@/audio';
import { AsyncView, CountdownRing, RouteStops, RouteStopsSkeleton } from '@/components';
import { AnimatedNumber, Button, ButtonSkeleton, Card, goBack, IconLabel, Screen, Skeleton, SkeletonLine, Text, toast, useTheme } from '@/design-system';
import { haptic, StaggerItem } from '@/motion';
import { currencySymbol, formatDistance, formatDuration, formatNumber, getRideRequest, useService, type RideRequest } from '@/services';

import { StatStrip, StatStripSkeleton } from './components/StatStrip';
import { useExitTransition } from './hooks/use-exit-transition';
import { etaMinutes } from './logic';
import { useRiderJobStore } from './store';

const EXPIRED_HOLD_MS = 1500;

const RING = 132;
// Height of the SwipeToConfirm track.
const SWIPE_HEIGHT = 60;

// Mirrors RequestBody: countdown, payout, trip stats and the route card.
function RequestSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }}>
      <View style={{ alignItems: 'center', gap: spacing.md }}>
        <Skeleton circle={RING} />
        <SkeletonLine variant="subhead" width="75%" align="center" />
      </View>
      <View style={{ alignItems: 'center', gap: spacing.xs }}>
        <SkeletonLine variant="overline" width={120} align="center" />
        <SkeletonLine variant="display" width={160} align="center" />
      </View>
      <StatStripSkeleton />
      <Card variant="outlined" style={{ gap: spacing.lg }}>
        <RouteStopsSkeleton />
        <SkeletonLine variant="callout" width="85%" />
        <SkeletonLine variant="callout" width="60%" />
      </Card>
    </View>
  );
}

function RequestFooterSkeleton() {
  return (
    <>
      <Skeleton height={SWIPE_HEIGHT} radius="pill" />
      <ButtonSkeleton size="md" />
    </>
  );
}

function RequestBody({ request }: { request: RideRequest }) {
  const { spacing } = useTheme();
  const [phase, setPhase] = useState<'open' | 'expired' | 'leaving'>('open');
  const { style, run } = useExitTransition();
  const accept = useRiderJobStore((s) => s.accept);
  const dismiss = useRiderJobStore((s) => s.dismissOffer);
  const open = phase === 'open';
  const { tapAlternatives } = useA11y();
  useLoopingSound('request-alert', open);

  const leave = (then: () => void) => {
    setPhase('leaving');
    run(then);
  };

  const onAccept = () => leave(() => {
    accept(request);
    router.replace('/rider/navigate');
  });

  const onDecline = () => {
    haptic('light');
    leave(() => {
      dismiss();
      goBack();
    });
  };

  const onExpire = () => {
    setPhase('expired');
    haptic('warning');
  };

  useEffect(() => {
    if (phase !== 'expired') return;
    const timer = setTimeout(() => {
      run(() => {
        dismiss();
        goBack();
        toast.show({ title: 'Request expired', message: 'It was offered to another courier.', tone: 'warning' });
      });
    }, EXPIRED_HOLD_MS);
    return () => clearTimeout(timer);
  }, [phase, run, dismiss]);

  const tripMinutes = etaMinutes(request.pickupDistanceKm + request.distanceKm);

  return (
    <Screen
      header={{ title: 'New request', back: false }}
      gap="xl"
      footer={
        phase === 'expired' ? (
          <Text variant="bodyStrong" color="textMuted" align="center">
            This request has expired
          </Text>
        ) : (
          <>
            <ConfirmAction
              label={tapAlternatives ? 'Accept request' : 'Swipe to accept'}
              confirmedLabel="Accepted"
              tone="success"
              disabled={!open}
              onConfirm={onAccept}
              accessibilityHint={`Accepts the ${formatDistance(request.distanceKm)} trip`}
              testID="accept-request"
            />
            <Button label="Decline" variant="ghost" size="md" disabled={!open} onPress={onDecline} />
          </>
        )
      }
    >
      <Animated.View style={[{ gap: spacing.xl }, style]}>
        <StaggerItem index={0} style={{ alignItems: 'center', gap: spacing.md }}>
          <CountdownRing seconds={request.expiresInSec} size={RING} running={open} onExpire={onExpire} />
          <Text variant="subhead" color="textMuted" align="center">
            Accept before it passes to the next courier
          </Text>
        </StaggerItem>
        <StaggerItem index={1} style={{ alignItems: 'center', gap: spacing.xs }}>
          <Text variant="overline" color="textSubtle" uppercase>
            Estimated payout
          </Text>
          <AnimatedNumber value={request.fare.amount} decimals={2} prefix={currencySymbol(request.fare.currency)} variant="display" />
        </StaggerItem>
        <StaggerItem index={2}>
          <StatStrip
            items={[
              { icon: Navigation, label: 'To pickup', value: formatDistance(request.pickupDistanceKm) },
              { icon: Route, label: 'Trip', value: formatDistance(request.distanceKm) },
              { icon: Clock, label: 'Total time', value: formatDuration(tripMinutes) },
            ]}
          />
        </StaggerItem>
        <StaggerItem index={3}>
          <Card variant="outlined" style={{ gap: spacing.lg }}>
            <RouteStops from={request.pickup.line1} fromCaption={`${request.pickup.area} · ${request.pickup.contactName}`} to={request.drop.line1} toCaption={`${request.drop.area} · ${request.drop.city}`} />
            <IconLabel icon={Package} iconColor="textMuted" label={`${request.package.description} · size ${request.package.size} · ${formatNumber(request.package.weightKg, 1)} kg${request.package.fragile ? ' · fragile' : ''}`} variant="callout" gap="md" numberOfLines={2} align="start" />
            <IconLabel icon={Star} iconColor="warning" label={`${request.customerName} · ${formatNumber(request.customerRating, 1)} customer rating`} variant="callout" gap="md" />
          </Card>
        </StaggerItem>
      </Animated.View>
    </Screen>
  );
}

export function RiderRequestScreen() {
  const state = useService(() => {
    const offer = useRiderJobStore.getState().offer;
    return offer ? Promise.resolve(offer) : getRideRequest();
  }, []);
  if (state.data) return <RequestBody request={state.data} />;
  return (
    <Screen header={{ title: 'New request', back: false }} footer={state.error ? undefined : <RequestFooterSkeleton />}>
      <AsyncView state={state} skeleton={<RequestSkeleton />}>
        {() => null}
      </AsyncView>
    </Screen>
  );
}
