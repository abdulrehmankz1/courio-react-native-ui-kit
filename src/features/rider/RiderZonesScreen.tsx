import { MapPinOff } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ZoneMap } from '@/components';
import { EmptyState, goBack, Screen, Skeleton, toast, useTheme } from '@/design-system';
import { getZones, useService } from '@/services';

import { ZoneDetail } from './components/ZoneDetail';
import { ZoneLegend } from './components/ZoneLegend';
import { hottestZone, RIDER_SPOT, zoneMapSummary } from './logic';

export function RiderZonesScreen() {
  const { layout, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const state = useService(getZones, []);
  const [picked, setPicked] = useState<string>();
  const zones = state.data;
  const selected = zones?.find((z) => z.id === picked) ?? (zones ? hottestZone(zones) : undefined);

  const headThere = () => {
    if (!selected) return;
    toast.show({ title: `Heading to ${selected.name}`, message: 'Requests there will appear as they open.', tone: 'info' });
    goBack();
  };

  return (
    <Screen header={{ title: 'Demand zones', subtitle: 'Live, updates every minute', back: true }} scroll={false} padded={false} safeBottom={false} gap="none" keyboard={false} contentStyle={{ paddingBottom: 0 }}>
      {state.error && !zones ? (
        <EmptyState icon={MapPinOff} title="Couldn't load zones" message="Check your connection and try again." action={{ label: 'Try again', onPress: state.refetch }} />
      ) : zones ? (
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            <ZoneMap zones={zones} selectedId={selected?.id} onSelect={setPicked} you={RIDER_SPOT} summary={zoneMapSummary(zones)} controls insets={{ top: 64, bottom: 12 }} style={{ flex: 1 }} />
            <View pointerEvents="box-none" style={{ position: 'absolute', top: spacing.md, left: layout.screenGutter, right: layout.screenGutter }}>
              <ZoneLegend />
            </View>
          </View>
          {selected ? (
            <View style={{ paddingHorizontal: layout.screenGutter, paddingTop: spacing.md, paddingBottom: Math.max(insets.bottom, spacing.lg) }}>
              <ZoneDetail zone={selected} onHeadThere={headThere} />
            </View>
          ) : null}
        </View>
      ) : (
        <Skeleton radius="none" style={{ flex: 1 }} />
      )}
    </Screen>
  );
}
