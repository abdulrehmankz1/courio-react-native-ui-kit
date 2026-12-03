import { router } from 'expo-router';
import { ChevronLeft, LocateFixed } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { bearingDegrees, compassWord } from '@/accessibility';
import { AsyncView, InteractiveMap, MapAnchor, RouteTrack, ServiceGrid, ServiceGridSkeleton, useRouteDraw } from '@/components';
import { BottomSheet, Chip, goBack, HScroll, IconButton, Screen, Text, toast, useTheme } from '@/design-system';
import { serviceArtItems, useServiceArt } from '@/features/discovery';
import { CityMap, cityMapViewBox, CourierMarker } from '@/illustrations';
import { usePulse } from '@/motion';
import { getAddresses, getServices, useService } from '@/services';
import { useSendDraftStore } from '@/store';

import { SearchPill } from './components/HomeParts';

const ME = { x: 220, y: 210 };
// Everything sits in the part of the city left visible above the services sheet.
const COURIERS = [
  { x: 120, y: 90, heading: 90 },
  { x: 270, y: 140, heading: 0 },
  { x: 315, y: 210, heading: 270 },
] as const;
// Nearest courier rides up Bedford Ave and turns onto N 7th St to reach you.
const NEAREST_ROUTE = [{ x: 170, y: 250 }, { x: 170, y: 218 }, { x: 172, y: 213 }, { x: 177, y: 210.5 }, { x: 184, y: 210 }, ME] as const;
const NEAREST_ETA_MIN = 6;
const COURIER_COUNT = COURIERS.length + 1;
const LABELS = [
  { text: 'Bedford Ave', x: 182, y: 160, rotate: 90 },
  { text: 'N 7th St', x: 290, y: 198, rotate: 0 },
  { text: 'McCarren Park', x: 120, y: 130, rotate: 0 },
] as const;
const MARKER = 36;
const MAP_CONTENT = { width: cityMapViewBox[0], height: cityMapViewBox[1] };
const NEARBY_KM = 2;
const SHEET_PEEK = 392;
const MAP_SUMMARY = `You are near ${LABELS[1].text}. ${COURIER_COUNT} couriers within ${NEARBY_KM} km. Nearest courier is ${compassWord(bearingDegrees(ME, NEAREST_ROUTE[0]))} of you on ${LABELS[0].text}, about ${NEAREST_ETA_MIN} minutes away. ${LABELS[2].text} is nearby.`;

function MeDot() {
  const { colors } = useTheme();
  const t = usePulse(true, 2000);
  const ring = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 1], [0.35, 0]), transform: [{ scale: interpolate(t.value, [0, 1], [0.6, 3]) }] }));
  return (
    <View pointerEvents="none" style={{ width: 20, height: 20, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primaryStrong }, ring]} />
      <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: colors.primaryStrong, borderWidth: 4, borderColor: colors.surface }} />
    </View>
  );
}

export function HomeMapScreen() {
  const { spacing, layout, isDark, illustration } = useTheme();
  const draw = useRouteDraw();
  const serviceArt = useServiceArt();
  const insets = useSafeAreaInsets();
  const services = useService(getServices, []);
  const addresses = useService(getAddresses, []);
  const sendTo = (id: string) => {
    const a = addresses.data?.find((x) => x.id === id);
    if (a) useSendDraftStore.getState().setDrop(a);
    router.push('/send');
  };

  return (
    <Screen header={false} scroll={false} padded={false} safeTop={false} keyboard={false}>
      <InteractiveMap content={MAP_CONTENT} anchor={{ x: 0.5, y: 0.34 }} insets={{ top: insets.top + 64, bottom: SHEET_PEEK }} summary={MAP_SUMMARY} style={StyleSheet.absoluteFill}>
        {(frame) => (
          <View style={StyleSheet.absoluteFill}>
            <CityMap width={frame.world.width} height={frame.world.height} variant={isDark ? 'dark' : 'light'} palette={illustration} />
            {LABELS.map((l) => (
              <MapAnchor key={l.text} x={l.x} y={l.y} width={140} height={18} pointerEvents="none">
                <Text variant="caption" color="textMuted" align="center" style={{ transform: [{ rotate: `${l.rotate}deg` }] }}>
                  {l.text}
                </Text>
              </MapAnchor>
            ))}
            {COURIERS.map((c) => (
              <MapAnchor key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={MARKER} height={MARKER} pointerEvents="none">
                <View style={{ transform: [{ rotate: `${c.heading}deg` }] }}>
                  <CourierMarker size={MARKER} palette={illustration} />
                </View>
              </MapAnchor>
            ))}
            <RouteTrack points={NEAREST_ROUTE} draw={draw} rider riderLabel="Nearest courier" label={`${NEAREST_ETA_MIN} min`} />
            <MapAnchor x={ME.x} y={ME.y} width={20} height={20} pointerEvents="none">
              <MeDot />
            </MapAnchor>
          </View>
        )}
      </InteractiveMap>

      <View style={{ position: 'absolute', top: insets.top + spacing.sm, left: layout.screenGutter, right: layout.screenGutter, flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
        <IconButton icon={ChevronLeft} label="Back to home" variant="surface" size="lg" onPress={goBack} />
        <View style={{ flex: 1 }}>
          <SearchPill placeholder="Where are you sending?" />
        </View>
      </View>
      <View style={{ position: 'absolute', end: layout.screenGutter, bottom: SHEET_PEEK + spacing.md }}>
        <IconButton icon={LocateFixed} label="Center on my location" variant="surface" size="lg" onPress={() => toast.show({ title: 'You are in Williamsburg', message: `${COURIER_COUNT} couriers within ${NEARBY_KM} km`, tone: 'info' })} />
      </View>

      <BottomSheet modal={false} snapPoints={[SHEET_PEEK, '72%']} initialSnap={0} accessibilityLabel="Services" contentStyle={{ paddingHorizontal: 0 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.lg, paddingHorizontal: spacing.xl, paddingBottom: insets.bottom + spacing.huge }}>
          <View style={{ gap: spacing.xs }}>
            <Text variant="title3">Send something nearby</Text>
            <Text variant="subhead" color="textMuted">
              {COURIER_COUNT} couriers within {NEARBY_KM} km · pickup in about {NEAREST_ETA_MIN} min
            </Text>
          </View>
          <HScroll>
            {(addresses.data ?? [])
              .filter((a) => !a.isDefault)
              .slice(0, 5)
              .map((a) => (
                <Chip key={a.id} size="sm" label={a.label} onPress={() => sendTo(a.id)} />
              ))}
          </HScroll>
          <AsyncView state={services} skeleton={<ServiceGridSkeleton />}>
            {(list) => (
              <ServiceGrid
                items={serviceArtItems(list)}
                columns={4}
                art={serviceArt}
                onPress={(item) => router.push(item.href)}
              />
            )}
          </AsyncView>
        </ScrollView>
      </BottomSheet>
    </Screen>
  );
}
