import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { boundsOf, buildRoute, coverScale, InteractiveMap, pointAt, ROUTE_PIN_HEIGHT, RouteTrack, useRouteDraw, type CourierInfo, type InteractiveMapHandle } from '@/components/Map';
import { useTheme } from '@/design-system';
import { useTimingValue } from '@/motion';
import type { Courier } from '@/services';

import { DOCK_CLEARANCE, dockOpacity } from './dock';
import { CityTiles } from './CityTiles';
import { CourierSheet, type CourierSheetTrip } from './CourierSheet';
import { APPROACH_POINTS, journeyBounds, MAP_CONTENT, MAP_LABELS, ORIGIN, PICKUP, ROUTE_POINTS } from './map-geometry';
import { MapLabel } from './MapLabel';
import { DistanceChip, MapModeControl } from './MapModeControl';
import { liveMapSummary, type LiveMapSnapshot } from './map-summary';
import { nextMapMode, type MapMode, type MapModeEvent } from './map-mode';
import { OriginMarker } from './OriginMarker';

export type LiveMapOrigin = { title: string; caption: string };

export type LiveMapProps = {
  progress: SharedValue<number>;
  showCourier?: boolean;
  courier?: CourierInfo;
  details?: { courier: Courier; trip: CourierSheetTrip };
  origin?: LiveMapOrigin;
  pickupLabel: string;
  dropLabel: string;
  distance?: { covered: string; left: string };
  topInset?: number;
  controls?: boolean;
  coverBottom?: number;
  dockOffset?: SharedValue<number>;
  dockHidden?: boolean;
  initialMode?: MapMode;
  onModeChange?: (mode: MapMode) => void;
  // JS-side trip snapshot that feeds the screen-reader map summary.
  snapshot?: LiveMapSnapshot;
};

// Screen pixels per city unit when following the courier, and the closest zoom allowed.
const FOLLOW_DENSITY = 1.55;
const MAX_DENSITY = 3.4;
const CONTROL_RESERVE = 112;
const ROUTE = buildRoute(ROUTE_POINTS);

export function LiveMap({
  progress,
  showCourier = true,
  courier,
  details,
  origin,
  pickupLabel,
  dropLabel,
  distance,
  topInset = 0,
  controls = false,
  coverBottom = 0,
  dockOffset,
  dockHidden = false,
  initialMode = 'overview',
  onModeChange,
  snapshot,
}: LiveMapProps) {
  const { spacing, layout } = useTheme();
  const map = useRef<InteractiveMapHandle>(null);
  const draw = useRouteDraw();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const unit = coverScale({ width, height }, MAP_CONTENT);
  const [dockHeight, setDockHeight] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [mode, setMode] = useState<MapMode>(showCourier ? initialMode : 'overview');
  const summary = showCourier && snapshot ? liveMapSummary(courier?.name ?? 'Your courier', snapshot) : `Route map from ${pickupLabel} to ${dropLabel}.`;
  const target = useDerivedValue(() => pointAt(ROUTE, progress.value));

  const padding = { top: topInset + ROUTE_PIN_HEIGHT + (origin ? 28 : 0), bottom: Math.max(CONTROL_RESERVE, dockHeight + 2 * DOCK_CLEARANCE) + coverBottom, left: layout.screenGutter + spacing.sm, right: layout.screenGutter + (controls ? 56 : spacing.sm) };
  const fitJourney = (animated = true) => map.current?.fitTo(journeyBounds(!!origin), padding, animated);

  const send = (event: MapModeEvent) => {
    const next = nextMapMode(mode, event);
    if (next === 'overview') fitJourney();
    if (next !== mode) {
      setMode(next);
      onModeChange?.(next);
    }
  };

  const latestFit = useRef(fitJourney);
  const latestMode = useRef(mode);
  useEffect(() => {
    latestFit.current = fitJourney;
    latestMode.current = mode;
  });
  const measured = height > 0;
  useEffect(() => {
    if (!measured) return;
    const t = setTimeout(() => {
      if (latestMode.current === 'overview') latestFit.current(false);
      else if (latestMode.current === 'follow') map.current?.recenter();
    }, 0);
    return () => clearTimeout(t);
  }, [measured]);
  useEffect(() => {
    if (latestMode.current === 'overview') latestFit.current(true);
  }, [coverBottom]);

  const focusOrigin = () => {
    send('focus');
    map.current?.fitTo(boundsOf([ORIGIN, PICKUP]), padding);
  };
  const visibleBottom = coverBottom + Math.max(CONTROL_RESERVE, dockHeight + 2 * DOCK_CLEARANCE);
  const anchorY = height > 0 ? Math.min(0.62, Math.max(0.25, (topInset + (height - topInset - visibleBottom) / 2) / height)) : 0.5;
  const onLayout = (e: LayoutChangeEvent) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height });
  const dockH = useSharedValue(0);
  const shown = useTimingValue(dockHidden ? 0 : 1, 'base');
  const dockStyle = useAnimatedStyle(() => {
    const offset = dockOffset ? dockOffset.value : DOCK_CLEARANCE;
    const opacity = dockOpacity(height, topInset, offset, dockH.value) * shown.value;
    return { opacity, transform: [{ translateY: -offset }] };
  });

  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout}>
      <InteractiveMap
        ref={map}
        content={MAP_CONTENT}
        target={showCourier ? target : undefined}
        follow={showCourier && mode === 'follow'}
        onInteractionStart={() => send('gesture')}
        onFollowChange={(next) => {
          if (next && showCourier) send('follow');
        }}
        followZoom={FOLLOW_DENSITY / unit}
        minZoom={1}
        maxZoom={MAX_DENSITY / unit}
        anchor={{ x: 0.5, y: anchorY }}
        controls={controls}
        recenterButton={false}
        recenterLabel="Follow courier"
        summary={summary}
        insets={{ top: topInset, bottom: visibleBottom, right: spacing.lg }}
        style={StyleSheet.absoluteFill}
        testID="live-map"
      >
        {(frame) => (
          <View style={StyleSheet.absoluteFill}>
            <CityTiles world={frame.world} />
            {MAP_LABELS.map((l) => (
              <MapLabel key={l.id} spec={l} />
            ))}
            {origin ? <RouteTrack points={APPROACH_POINTS} progress={1} draw={draw} /> : null}
            {origin ? <OriginMarker x={ORIGIN.x} y={ORIGIN.y} title={origin.title} caption={origin.caption} onPress={focusOrigin} /> : null}
            <RouteTrack
              points={ROUTE_POINTS}
              progress={progress}
              draw={draw}
              origin={{ kind: 'pickup', label: pickupLabel }}
              destination={{ kind: 'drop', label: dropLabel }}
              rider={showCourier ? (courier ?? true) : false}
              onRiderPress={showCourier && details ? () => setDetailsOpen(true) : undefined}
            />
          </View>
        )}
      </InteractiveMap>
      <Animated.View
        testID="map-dock"
        pointerEvents={dockHidden ? 'none' : 'box-none'}
        onLayout={(e) => {
          dockH.set(e.nativeEvent.layout.height);
          setDockHeight(e.nativeEvent.layout.height);
        }}
        style={[{ position: 'absolute', left: layout.screenGutter, right: layout.screenGutter, bottom: 0, gap: spacing.sm }, dockStyle]}
      >
        {distance ? <DistanceChip covered={distance.covered} left={distance.left} /> : null}
        {showCourier ? <MapModeControl mode={mode} onOverview={() => send('overview')} onFollow={() => send('follow')} /> : null}
      </Animated.View>
      {details ? <CourierSheet visible={detailsOpen} onClose={() => setDetailsOpen(false)} courier={details.courier} trip={details.trip} /> : null}
    </View>
  );
}
