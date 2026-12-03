import { router } from 'expo-router';
import { Clock, Warehouse } from 'lucide-react-native';
import { useState } from 'react';
import { type LayoutChangeEvent, ScrollView, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { VisuallyHidden } from '@/accessibility';
import { AsyncView } from '@/components';
import { Button, Card, IconLabel, PressableScale, Screen, SegmentedControl, Skeleton, SkeletonLine, Tag, Text, useTextMetrics, useTheme } from '@/design-system';
import { CityMap, cityMapViewBox, ServiceLocker } from '@/illustrations';
import { StaggerItem, useTimingValue } from '@/motion';
import { formatDistance, useService } from '@/services';
import { useSendDraftStore } from '@/store';

import { getLockerPins, lockerAddress, type LockerPin } from './lockers-data';

type Mode = 'map' | 'list';

// Spoken alternative read before the locker pins.
function lockerMapSummary(lockers: readonly LockerPin[], selected: LockerPin) {
  const open = lockers.filter((l) => l.freeSlots > 0).length;
  const nearest = [...lockers].sort((a, b) => a.distanceKm - b.distanceKm)[0];
  return `Map of ${lockers.length} lockers, ${open} with free slots. Nearest is ${nearest?.name ?? selected.name}, ${formatDistance((nearest ?? selected).distanceKm)}. Selected: ${selected.name}.`;
}

const sendHere = (l: LockerPin) => {
  useSendDraftStore.getState().setDrop(lockerAddress(l));
  router.push('/send');
};

function LockerSummary({ locker, compact }: { locker: LockerPin; compact?: boolean }) {
  const { spacing } = useTheme();
  const full = locker.freeSlots === 0;
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Text variant="headline" style={{ flex: 1 }} numberOfLines={1}>
          {locker.name}
        </Text>
        <Text variant="footnote" color="textMuted" tabular>
          {formatDistance(locker.distanceKm)}
        </Text>
      </View>
      <Text variant="subhead" color="textMuted">
        {locker.line1}, {locker.area}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, alignItems: 'center' }}>
        <Tag label={full ? 'Full today' : `${locker.freeSlots} free`} tone={full ? 'danger' : locker.freeSlots < 3 ? 'warning' : 'success'} />
        <Tag label={`Sizes ${locker.sizes.join(' · ')}`} tone="neutral" />
        {compact ? null : (
          <IconLabel icon={Clock} variant="caption" color="textSubtle" label={locker.hours} />
        )}
      </View>
    </View>
  );
}

function LockerSummarySkeleton() {
  const { spacing } = useTheme();
  const tag = useTextMetrics('footnote').lineBox + spacing.xs * 2;
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <SkeletonLine variant="headline" width="60%" />
        </View>
        <SkeletonLine variant="footnote" width={40} />
      </View>
      <SkeletonLine variant="subhead" width="75%" />
      <View style={{ flexDirection: 'row', gap: spacing.xs }}>
        <Skeleton width={64} height={tag} radius="pill" />
        <Skeleton width={96} height={tag} radius="pill" />
      </View>
    </View>
  );
}

// Mirrors the map view: a full-height rounded map with the info card docked at its foot.
function LockersSkeleton() {
  const { spacing, layout: touch } = useTheme();
  return (
    <View style={{ flex: 1 }} accessibilityLabel="Loading lockers" accessibilityRole="progressbar">
      <Skeleton radius="xl" style={{ flex: 1 }} />
      <View style={{ position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md }}>
        <Card padding="lg" radius="lg">
          <LockerSummarySkeleton />
          <Skeleton height={touch.buttonHeight.md} radius="pill" style={{ marginTop: spacing.md }} />
        </Card>
      </View>
    </View>
  );
}

function LockerMap({ lockers, selected, onSelect }: { lockers: LockerPin[]; selected: LockerPin; onSelect: (l: LockerPin) => void }) {
  const { colors, spacing, radius, isDark, illustration, shadow } = useTheme();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [cardH, setCardH] = useState(0);
  const scale = Math.max(box.w / cityMapViewBox[0], box.h / cityMapViewBox[1]);
  const ox = Math.floor((box.w - cityMapViewBox[0] * scale) / 2);
  const oy = Math.floor((box.h - cityMapViewBox[1] * scale) / 2);
  // Markers stay inside the visible map above the info card, never under it or past the frame edge.
  const clampX = (x: number, d: number) => Math.min(box.w - d / 2 - spacing.sm, Math.max(d / 2 + spacing.sm, x));
  const clampY = (y: number, d: number) => Math.min(box.h - cardH - spacing.md * 2 - d / 2, Math.max(d / 2 + spacing.sm, y));
  return (
    <View style={{ flex: 1, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.sunken }} onLayout={(e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {box.w > 0 ? (
        <>
          <VisuallyHidden testID="locker-map-summary">{lockerMapSummary(lockers, selected)}</VisuallyHidden>
          <View style={{ position: 'absolute', left: ox, top: oy }} pointerEvents="none">
            <CityMap width={Math.ceil(cityMapViewBox[0] * scale) + 2} height={Math.ceil(cityMapViewBox[1] * scale) + 2} variant={isDark ? 'dark' : 'light'} palette={illustration} />
          </View>
          {lockers.map((l) => {
            const active = l.id === selected.id;
            const d = active ? 52 : 40;
            return (
              <PressableScale
                key={l.id}
                onPress={() => onSelect(l)}
                haptic="selection"
                accessibilityLabel={`${l.name}, ${formatDistance(l.distanceKm)}, ${l.freeSlots} free lockers`}
                accessibilityState={{ selected: active }}
                style={{ position: 'absolute', left: clampX(ox + l.x * scale, d) - d / 2, top: clampY(oy + l.y * scale, d) - d / 2, zIndex: active ? 2 : 1 }}
                contentStyle={{ width: d, height: d, borderRadius: radius.md, backgroundColor: active ? colors.primaryFill : colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: active ? colors.surface : colors.line, opacity: l.freeSlots ? 1 : 0.6, ...shadow('md') }}
              >
                <ServiceLocker size={d - 12} palette={illustration} />
              </PressableScale>
            );
          })}
          <View onLayout={(e: LayoutChangeEvent) => setCardH(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, zIndex: 10, elevation: 10 }}>
            <Card padding="lg" radius="lg">
              <LockerSummary locker={selected} />
              <Button label={selected.freeSlots ? 'Send to this locker' : 'No free lockers today'} size="md" disabled={!selected.freeSlots} onPress={() => sendHere(selected)} style={{ marginTop: spacing.md }} />
            </Card>
          </View>
        </>
      ) : null}
    </View>
  );
}

export function LockersScreen() {
  const { spacing, illustration } = useTheme();
  const state = useService(getLockerPins, []);
  const [mode, setMode] = useState<Mode>('map');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const t = useTimingValue(mode === 'map' ? 1 : 0, 'slow');
  const mapLayer = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ scale: interpolate(t.value, [0, 1], [0.97, 1]) }] }));
  const listLayer = useAnimatedStyle(() => ({ opacity: 1 - t.value, transform: [{ translateY: interpolate(t.value, [0, 1], [0, 12]) }] }));

  return (
    <Screen header={{ title: 'Lockers and pickup points', back: true }} scroll={false}>
      <SegmentedControl
        accessibilityLabel="View"
        options={[
          { value: 'map', label: 'Map' },
          { value: 'list', label: 'List' },
        ]}
        value={mode}
        onChange={setMode}
      />
      <AsyncView state={state} skeleton={<LockersSkeleton />} isEmpty={(l) => l.length === 0} empty={{ icon: Warehouse, title: 'No lockers nearby', message: 'Lockers are live in New York, London and Dubai.' }}>
        {(lockers) => {
          const selected = lockers.find((l) => l.id === selectedId) ?? lockers[0];
          return (
            <View style={{ flex: 1 }}>
              <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, mapLayer]} pointerEvents={mode === 'map' ? 'auto' : 'none'} accessibilityElementsHidden={mode !== 'map'} importantForAccessibility={mode === 'map' ? 'auto' : 'no-hide-descendants'}>
                <LockerMap lockers={lockers} selected={selected} onSelect={(l) => setSelectedId(l.id)} />
              </Animated.View>
              <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, listLayer]} pointerEvents={mode === 'list' ? 'auto' : 'none'} accessibilityElementsHidden={mode !== 'list'} importantForAccessibility={mode === 'list' ? 'auto' : 'no-hide-descendants'}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xxl }}>
                  {lockers.map((l, i) => (
                    <StaggerItem key={l.id} index={i}>
                      <Card
                        padding="lg"
                        onPress={() => {
                          setSelectedId(l.id);
                          setMode('map');
                        }}
                        accessibilityLabel={`${l.name}, ${formatDistance(l.distanceKm)}, show on map`}
                      >
                        <View style={{ flexDirection: 'row', gap: spacing.md }}>
                          <ServiceLocker size={48} palette={illustration} />
                          <View style={{ flex: 1 }}>
                            <LockerSummary locker={l} />
                          </View>
                        </View>
                      </Card>
                    </StaggerItem>
                  ))}
                </ScrollView>
              </Animated.View>
            </View>
          );
        }}
      </AsyncView>
    </Screen>
  );
}
