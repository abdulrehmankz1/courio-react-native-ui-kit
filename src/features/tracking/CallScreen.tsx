import { router, useLocalSearchParams } from 'expo-router';
import { ChevronDown, Grid3x3, Lock, MessageCircle, Package, Mic, MicOff, Phone, PhoneOff, Volume2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLoopingSound } from '@/audio';
import { Island, IslandIcon, IslandLabel, RippleRings, useIslandClearance } from '@/components';
import { Avatar, Card, goBack, IconButton, IconLabel, Screen, Skeleton, SkeletonLine, Text, toast, useLtrRun, useTheme } from '@/design-system';
import { haptic, StaggerItem, useNow } from '@/motion';
import { formatDistance, formatTime, formatTimer, minutesAfter } from '@/services';

import { OrderAsync } from '../orders/components/OrderAsync';
import { useRouteId } from '../orders/hooks';
import { isLive } from '../orders/order-rules';
import { CallControl, CallControlSkeleton } from './components/CallControl';
import { nbsp } from './format';
import { useCourierContext, type CourierContext } from './hooks/use-courier';
import { useTripSnapshot } from './hooks/use-live-progress';

type Phase = 'ringing' | 'connected' | 'ended';
const RING_MS = 2600;
const AVATAR = 132;

type CallParty = { name: string; avatarUrl?: string };

function Call({ courier, order, eta, party = courier }: CourierContext & { party?: CallParty }) {
  const { spacing } = useTheme();
  const ltr = useLtrRun();
  // The minimise button sits below the call Island so it stays tappable.
  const islandGap = Math.max(0, useIslandClearance() - useSafeAreaInsets().top - spacing.sm);
  const rider = party !== courier;
  const [phase, setPhase] = useState<Phase>('ringing');
  const [connectedAt, setConnectedAt] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const now = useNow(1000, phase === 'connected');
  const first = party.name.split(' ')[0];
  const trip = useTripSnapshot(order?.id ?? '', eta?.progress ?? order?.progress ?? 0, eta?.minutes ?? 0, !!order && !!eta && isLive(order.status));
  useLoopingSound('call-ring', phase === 'ringing');
  const elapsed = phase === 'ringing' ? '00:00' : formatTimer((now - connectedAt) / 1000);

  useEffect(() => {
    const t = setTimeout(() => {
      haptic('success');
      setConnectedAt(Date.now());
      setPhase('connected');
    }, RING_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase !== 'ended') return;
    const t = setTimeout(goBack, 900);
    return () => clearTimeout(t);
  }, [phase]);

  const status = phase === 'ringing' ? 'Calling…' : phase === 'ended' ? `Call ended · ${elapsed}` : elapsed;
  const chat = () => (order ? router.replace({ pathname: '/chat/[id]', params: { id: order.id } }) : toast.comingSoon('Messaging this courier'));

  return (
    <Screen
      background="hero"
      scroll={false}
      header={false}
      gap="none"
      overlay={
        <Island
          visible={phase === 'connected'}
          accessibilityLabel={`On call with ${first}, ${elapsed}`}
          leading={<IslandIcon icon={Phone} tone="success" />}
          trailing={<IslandLabel>{elapsed}</IslandLabel>}
          title={`On call with ${first}`}
        />
      }
    >
      <View style={{ flexDirection: 'row', paddingTop: islandGap }}>
        <IconButton icon={ChevronDown} label="Minimize call" variant="surface" onPress={goBack} />
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg }}>
        <StaggerItem index={0} preset="zoom" style={{ marginVertical: AVATAR * 0.45 }}>
          <RippleRings size={AVATAR} active={phase === 'ringing'}>
            <Avatar name={party.name} uri={party.avatarUrl} size={AVATAR} ring />
          </RippleRings>
        </StaggerItem>
        <StaggerItem index={1} style={{ alignItems: 'center', gap: spacing.xs }}>
          <Text variant="title1" align="center">
            {party.name}
          </Text>
          <Text variant="headline" color={phase === 'connected' ? 'success' : 'textMuted'} tabular accessibilityLiveRegion="polite">
            {status}
          </Text>
          <IconLabel icon={Lock} label={`${order ? `${ltr(order.code)} · ` : ''}Both numbers stay private`} variant="footnote" color="textSubtle" justify="center" style={{ marginTop: spacing.sm }} />
        </StaggerItem>
      </View>
      {order ? (
        <StaggerItem index={2} style={{ marginBottom: spacing.xxl }}>
          <Card variant="outlined" padding="md">
            <IconLabel
              icon={Package}
              iconColor="primary"
              variant="subhead"
              align="start"
              label={rider ? `${order.package.description} · ${order.drop.line1}` : trip.arrived ? `${order.package.description} · ${first} is at the door` : `${order.package.description} · ${first} is ${nbsp(formatDistance(order.distanceKm * (1 - trip.progress)))} away, arriving around ${nbsp(formatTime(eta ? minutesAfter(trip.etaMinutes) : order.eta))}`}
            />
          </Card>
        </StaggerItem>
      ) : null}
      <StaggerItem index={3} style={{ gap: spacing.xxl, paddingBottom: spacing.xl }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          <CallControl icon={muted ? MicOff : Mic} label={muted ? 'Unmute' : 'Mute'} active={muted} onPress={() => setMuted((m) => !m)} />
          <CallControl icon={Volume2} label="Speaker" active={speaker} onPress={() => setSpeaker((s) => !s)} />
          <CallControl icon={Grid3x3} label="Keypad" onPress={() => toast.comingSoon('In-call keypad')} />
          <CallControl icon={MessageCircle} label="Message" onPress={chat} />
        </View>
        <View style={{ alignItems: 'center' }}>
          <CallControl icon={PhoneOff} label={phase === 'ended' ? 'Ended' : 'End call'} tone="danger" size={76} onPress={() => (phase === 'ended' ? goBack() : setPhase('ended'))} />
        </View>
      </StaggerItem>
    </Screen>
  );
}

// Same frame as Call: minimise button, centred avatar and name, order card and the control rows.
function CallSkeleton() {
  const { spacing } = useTheme();
  const islandGap = Math.max(0, useIslandClearance() - useSafeAreaInsets().top - spacing.sm);
  return (
    <Screen background="hero" scroll={false} header={false} gap="none">
      <View style={{ flexDirection: 'row', paddingTop: islandGap }}>
        <IconButton icon={ChevronDown} label="Minimize call" variant="surface" onPress={goBack} />
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg }} accessibilityLabel="Connecting call" accessibilityRole="progressbar">
        <View style={{ marginVertical: AVATAR * 0.45 }}>
          <Skeleton circle={AVATAR} />
        </View>
        <View style={{ alignItems: 'center', gap: spacing.xs, alignSelf: 'stretch' }}>
          <SkeletonLine variant="title1" width="50%" align="center" />
          <SkeletonLine variant="headline" width="25%" align="center" />
          <View style={{ marginTop: spacing.sm, alignSelf: 'stretch' }}>
            <SkeletonLine variant="footnote" width="60%" align="center" />
          </View>
        </View>
      </View>
      <View style={{ marginBottom: spacing.xxl }}>
        <Card variant="outlined" padding="md">
          <SkeletonLine variant="subhead" lines={2} lastWidth="55%" />
        </Card>
      </View>
      <View style={{ gap: spacing.xxl, paddingBottom: spacing.xl }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          {[0, 1, 2, 3].map((i) => (
            <CallControlSkeleton key={i} />
          ))}
        </View>
        <View style={{ alignItems: 'center' }}>
          <CallControlSkeleton size={76} />
        </View>
      </View>
    </Screen>
  );
}

export function CallScreen() {
  const state = useCourierContext(useRouteId());
  const { party } = useLocalSearchParams<{ party?: string }>();
  if (state.data) return <Call {...state.data} party={party === 'customer' && state.data.order ? { name: state.data.order.recipient.name } : undefined} />;
  if (state.loading && !state.error) return <CallSkeleton />;
  return (
    <Screen header={{ title: 'Call', back: true }}>
      <OrderAsync state={state}>{() => null}</OrderAsync>
    </Screen>
  );
}
