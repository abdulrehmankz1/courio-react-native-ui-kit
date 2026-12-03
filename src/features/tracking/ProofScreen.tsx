import { router, useLocalSearchParams } from 'expo-router';
import { CircleAlert, KeyRound, MapPin, PackageCheck } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { SignaturePad } from '@/components';
import { Button, ButtonSkeleton, Card, ListGroup, ListRow, ListRowSkeleton, Screen, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { haptic, StaggerItem, useSafeAction } from '@/motion';
import { formatDate, formatTime, type Tracking } from '@/services';

import { OrderAsync } from '../orders/components/OrderAsync';
import { useRouteId, useTrackingData } from '../orders/hooks';
import { useOrderActivityStore } from '../orders/store';
import { ProofPhoto } from './components/ProofPhoto';
import { ProofShareButton } from './components/ProofShareButton';

const SIGNED = 'M8 62C22 30 34 22 38 34C42 48 26 74 34 72C44 70 52 36 62 40C70 44 60 66 70 64C82 62 88 44 98 46C106 48 100 62 110 60C130 56 150 38 172 44M150 70C190 62 230 58 286 54';

function SignedView({ data }: { data: Tracking }) {
  const { colors, spacing } = useTheme();
  const { order, courier } = data;
  return (
    <>
      <StaggerItem index={0}>
        <ProofPhoto caption={`${courier?.name.split(' ')[0] ?? 'Courier'} · ${formatTime(order.eta)}`} height={SIGNED_PHOTO} />
      </StaggerItem>
      <StaggerItem index={1}>
        <Card>
          <View style={{ gap: spacing.sm }}>
            <Text variant="subhead" color="textMuted">
              Signed by {order.recipient.name}
            </Text>
            <Svg width="100%" height={SIGNATURE_H} viewBox="0 0 300 90" accessibilityLabel={`Signature of ${order.recipient.name}`}>
              <Path d={SIGNED} stroke={colors.text} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </View>
        </Card>
      </StaggerItem>
      <StaggerItem index={2}>
        <ListGroup title="Handover">
          <ListRow icon={PackageCheck} title="Delivered" subtitle={formatDate(order.eta, { weekday: true, time: true })} />
          <ListRow icon={MapPin} title={order.drop.line1} subtitle={`${order.drop.area}, ${order.drop.city}`} />
          <ListRow icon={KeyRound} title="Verified with one-time code" subtitle="The code matched the one sent to the recipient" />
        </ListGroup>
      </StaggerItem>
      <Button label="Something's not right" variant="ghost" leftIcon={CircleAlert} onPress={() => router.push({ pathname: '/report/[id]', params: { id: order.id } })} />
    </>
  );
}

function SignView({ data, strokes, onChange }: { data: Tracking; strokes: string[]; onChange: (s: string[]) => void }) {
  const { spacing } = useTheme();
  const { order, courier } = data;
  return (
    <View style={{ flex: 1, gap: spacing.lg }}>
      <StaggerItem index={0}>
        <ProofPhoto caption={`Taken by ${courier?.name.split(' ')[0] ?? 'your courier'} just now`} height={SIGN_PHOTO} />
      </StaggerItem>
      <StaggerItem index={1} style={{ gap: spacing.xs }}>
        <Text variant="title3">Sign to confirm receipt</Text>
        <Text variant="subhead" color="textMuted">
          {order.package.description} for {order.recipient.name}, sent from {order.pickup.area}. Check the seal before signing.
        </Text>
      </StaggerItem>
      <StaggerItem index={2}>
        <SignaturePad strokes={strokes} onChange={onChange} label={`Signature · ${order.recipient.name}`} height={190} />
      </StaggerItem>
    </View>
  );
}

const SIGNED_PHOTO = 220;
const SIGN_PHOTO = 168;
const SIGNATURE_H = 84;

function SignedSkeleton() {
  const { spacing, radius } = useTheme();
  return (
    <>
      <Skeleton height={SIGNED_PHOTO} radius={radius.lg} />
      <Card>
        <View style={{ gap: spacing.sm }}>
          <SkeletonLine variant="subhead" width="50%" />
          <Skeleton height={SIGNATURE_H} radius="md" />
        </View>
      </Card>
      <ListGroup title="Handover">
        <ListRowSkeleton />
        <ListRowSkeleton />
        <ListRowSkeleton />
      </ListGroup>
      <ButtonSkeleton />
    </>
  );
}

function SignSkeleton({ strokes, onChange }: { strokes: string[]; onChange: (s: string[]) => void }) {
  const { spacing, radius } = useTheme();
  return (
    <View style={{ flex: 1, gap: spacing.lg }}>
      <Skeleton height={SIGN_PHOTO} radius={radius.lg} />
      <View style={{ gap: spacing.xs }}>
        <SkeletonLine variant="title3" width="65%" />
        <SkeletonLine variant="subhead" lines={2} lastWidth="55%" />
      </View>
      <SignaturePad strokes={strokes} onChange={onChange} height={190} />
    </View>
  );
}

export function ProofScreen() {
  const id = useRouteId();
  const { view } = useLocalSearchParams<{ view?: string }>();
  const state = useTrackingData(id);
  const patch = useOrderActivityStore((s) => s.patch);
  const [strokes, setStrokes] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const runOnce = useSafeAction();
  const signed = view === '1' || state.data?.order.status === 'delivered';

  const confirm = () => {
    setSaving(true);
    runOnce(() => {
      haptic('success');
      router.replace({ pathname: '/delivered/[id]', params: { id } });
      patch(id, { status: 'delivered' });
    }, 700);
  };

  return (
    <Screen
      header={{ title: signed ? 'Proof of delivery' : 'Confirm delivery', back: true, right: signed && state.data ? <ProofShareButton data={state.data} /> : undefined }}
      scroll={signed}
      footer={(state.data || state.loading) && !signed ? <Button label="Confirm receipt" leftIcon={PackageCheck} disabled={strokes.length === 0 || !state.data} loading={saving} onPress={confirm} /> : undefined}
    >
      <OrderAsync state={state} skeleton={signed ? <SignedSkeleton /> : <SignSkeleton strokes={strokes} onChange={setStrokes} />}>{(data) => (signed ? <SignedView data={data} /> : <SignView data={data} strokes={strokes} onChange={setStrokes} />)}</OrderAsync>
    </Screen>
  );
}
