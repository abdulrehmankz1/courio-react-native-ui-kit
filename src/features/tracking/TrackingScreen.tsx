import { router } from 'expo-router';
import { Maximize2 } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useOrderAnnouncements } from '@/accessibility';
import { CourierCard, dockOffset, LiveMap, RouteStops, SectionHeader, Timeline, useIslandClearance } from '@/components';
import { BottomSheet, Button, Card, Divider, IconButton, useTheme } from '@/design-system';
import type { Tracking } from '@/services';
import { useAuthStore } from '@/store';

import { timelineSteps } from '../orders/order-rules';
import { ArrivalLayer } from './components/ArrivalLayer';
import { EtaSummary } from './components/EtaSummary';
import { MapTopBar } from './components/MapTopBar';
import { TrackingGate } from './components/TrackingGate';
import { TrackingIsland } from './components/TrackingIsland';
import { TrackingMenu } from './components/TrackingMenu';
import { useArrivalHandoff } from './hooks/use-arrival-handoff';
import { journeyMapProps } from './hooks/use-journey-map';
import { useTripState } from './hooks/use-trip';

const PEEK = 292;
const SNAPS = [PEEK, '58%', '92%'] as const;

// Guests track by code only: courier contact, the order and the full map need an account.
const useIsGuest = () => useAuthStore((s) => s.status) !== 'signedIn';

function SheetBody({ data, guest }: { data: Tracking; guest: boolean }) {
  const { spacing } = useTheme();
  const { order, courier } = data;
  const params = { id: order.id };
  const steps = timelineSteps(order);
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.xxxl }}>
      {courier && guest ? (
        <View style={{ gap: spacing.md }}>
          <CourierCard courier={courier} caption="Log in to message or call your courier" />
          <Button label="Log in to contact the courier" variant="secondary" size="sm" onPress={() => router.push('/login')} />
        </View>
      ) : courier ? (
        <CourierCard
          courier={courier}
          onPress={() => router.push({ pathname: '/courier/[id]', params: { id: courier.id, order: order.id } })}
          onChat={() => router.push({ pathname: '/chat/[id]', params })}
          onCall={() => router.push({ pathname: '/call/[id]', params })}
        />
      ) : null}
      <Card variant="filled" padding="lg">
        <RouteStops from={order.pickup.line1} fromCaption={`Pickup · ${order.pickup.area}`} to={order.drop.line1} toCaption={`Drop-off · ${order.recipient.name}`} />
      </Card>
      <Divider />
      <View style={{ gap: spacing.lg }}>
        <SectionHeader title="Delivery progress" actionLabel="Details" onAction={guest ? undefined : () => router.push({ pathname: '/orders/[id]', params })} />
        <Timeline steps={steps} animateOnMount />
      </View>
    </ScrollView>
  );
}

function LiveTracking({ data }: { data: Tracking }) {
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const guest = useIsGuest();
  const trip = useTripState(data);
  const { details, ...journey } = journeyMapProps(data, trip);
  const legKm = journey.snapshot?.legKm;
  useOrderAnnouncements({ status: data.order.status, distanceMeters: legKm === undefined || trip.arrived ? undefined : legKm * (1 - trip.current) * 1000, subject: data.courier?.name ?? 'Your courier' });
  const barTop = Math.max(insets.top, useIslandClearance());
  const handoff = useArrivalHandoff({ orderId: data.order.id, status: data.order.status, arrived: trip.arrived });
  const here = trip.arrived || handoff.active;
  const [snap, setSnap] = useState(0);
  const sheetH = [PEEK, height * 0.58, height * 0.92][snap] ?? PEEK;
  const sheetVisible = useSharedValue(PEEK);
  const dock = useDerivedValue(() => dockOffset(sheetVisible.value, insets.bottom, 0));
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <View style={StyleSheet.absoluteFill}>
        <LiveMap
          progress={trip.progress}
          topInset={barTop + 56}
          coverBottom={Math.min(sheetH, height * 0.58) + insets.bottom}
          dockOffset={dock}
          dockHidden={handoff.active || snap === SNAPS.length - 1}
          {...journey}
          details={guest ? undefined : details}
        />
      </View>
      <MapTopBar
        belowIsland
        right={
          <>
            {guest ? null : <IconButton icon={Maximize2} label="Full screen map" variant="surface" onPress={() => router.push({ pathname: '/track/map/[id]', params: { id: data.order.id } })} />}
            <TrackingMenu order={data.order} guest={guest} />
          </>
        }
      />
      {/* The arrival card replaces the details sheet; a second sheet would peek out behind it. */}
      {handoff.active && data.courier ? null : (
        <BottomSheet
          modal={false}
          snapPoints={SNAPS}
          initialSnap={0}
          onSnap={setSnap}
          position={sheetVisible}
          accessibilityLabel="Delivery details"
          header={<EtaSummary order={data.order} progress={here ? 1 : trip.current} etaMinutes={here ? 0 : trip.etaMinutes} arrived={here} courierName={data.courier?.name} guest={guest} />}
        >
          <SheetBody data={data} guest={guest} />
        </BottomSheet>
      )}
      <TrackingIsland data={data} progress={here ? 1 : trip.current} etaMinutes={here ? 0 : trip.etaMinutes} arrived={here} handoff={handoff} />
      <ArrivalLayer data={data} handoff={handoff} guest={guest} />
    </View>
  );
}

export function TrackingScreen() {
  return <TrackingGate title="Live tracking">{(data) => <LiveTracking data={data} />}</TrackingGate>;
}
