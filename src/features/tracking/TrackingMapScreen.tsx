import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useDerivedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CourierCard, dockOffset, LiveMap, useIslandClearance } from '@/components';
import { Card, Divider, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import type { Tracking } from '@/services';

import { ArrivalLayer } from './components/ArrivalLayer';
import { EtaSummary } from './components/EtaSummary';
import { MapTopBar } from './components/MapTopBar';
import { TrackingGate } from './components/TrackingGate';
import { TrackingIsland } from './components/TrackingIsland';
import { TrackingMenu } from './components/TrackingMenu';
import { useArrivalHandoff } from './hooks/use-arrival-handoff';
import { journeyMapProps } from './hooks/use-journey-map';
import { useTripState } from './hooks/use-trip';

function FullMap({ data }: { data: Tracking }) {
  const { colors, spacing, layout } = useTheme();
  const insets = useSafeAreaInsets();
  const barTop = Math.max(insets.top, useIslandClearance());
  const trip = useTripState(data);
  const handoff = useArrivalHandoff({ orderId: data.order.id, status: data.order.status, arrived: trip.arrived });
  const here = trip.arrived || handoff.active;
  const [cardH, setCardH] = useState(260);
  const { order, courier } = data;
  const params = { id: order.id };
  const bottom = insets.bottom + spacing.lg;
  const dock = useDerivedValue(() => dockOffset(cardH, bottom, 0));
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <View style={StyleSheet.absoluteFill}>
        <LiveMap progress={trip.progress} topInset={barTop + 56} controls coverBottom={cardH + bottom} dockOffset={dock} dockHidden={handoff.active} {...journeyMapProps(data, trip)} />
      </View>
      <MapTopBar belowIsland right={<TrackingMenu order={order} />} />
      <StaggerItem index={2} style={{ position: 'absolute', left: layout.screenGutter, right: layout.screenGutter, bottom }}>
        <View onLayout={(e) => setCardH(e.nativeEvent.layout.height)}>
          <Card padding="none" radius="xl" style={{ paddingVertical: spacing.lg }}>
            <View style={{ gap: spacing.lg }}>
              <EtaSummary order={order} progress={here ? 1 : trip.current} etaMinutes={here ? 0 : trip.etaMinutes} arrived={here} courierName={courier?.name} />
              {courier ? (
                <>
                  <Divider />
                  <View style={{ paddingHorizontal: spacing.xl }}>
                    <CourierCard
                      courier={courier}
                      onPress={() => router.push({ pathname: '/courier/[id]', params: { id: courier.id, order: order.id } })}
                      onChat={() => router.push({ pathname: '/chat/[id]', params })}
                      onCall={() => router.push({ pathname: '/call/[id]', params })}
                    />
                  </View>
                </>
              ) : null}
            </View>
          </Card>
        </View>
      </StaggerItem>
      <TrackingIsland data={data} progress={here ? 1 : trip.current} etaMinutes={here ? 0 : trip.etaMinutes} arrived={here} handoff={handoff} />
      <ArrivalLayer data={data} handoff={handoff} />
    </View>
  );
}

export function TrackingMapScreen() {
  return <TrackingGate title="Live map">{(data) => <FullMap data={data} />}</TrackingGate>;
}
