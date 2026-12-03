import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Text, useTheme } from '@/design-system';
import { durations, easings, useReduceMotion } from '@/motion';

import { MapAnchor } from './MapAnchor';
import { useMapFrame } from './MapContext';
import type { Point } from './map-math';
import { buildRoute, pathData, pointAt } from './route-geometry';
import { routeTones } from './route-tones';
import { RouteRider, type CourierInfo } from './RouteRider';
import { RouteStopPin, type RouteStop } from './RouteStopPin';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CASING_PX = 11;
const BASE_PX = 6;
const PROGRESS_PX = 7;
const DRAW_MS = 1400;
const CHIP = { width: 120, height: 28 };
const ROUND = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export type RouteTrackProps = {
  points: readonly Point[];
  progress?: SharedValue<number> | number;
  draw?: SharedValue<number>;
  origin?: RouteStop;
  destination?: RouteStop;
  rider?: boolean | CourierInfo;
  riderLabel?: string;
  onRiderPress?: () => void;
  label?: string;
  stopDelay?: number;
};

// Draw-in value for a route (0 → 1 once); reduce motion starts fully drawn.
export function useRouteDraw(delay?: number) {
  const reduce = useReduceMotion();
  const draw = useSharedValue(reduce ? 1 : 0);
  const wait = delay ?? durations.base;
  useEffect(() => {
    if (reduce) draw.set(1);
    else draw.set(withDelay(wait, withTiming(1, { duration: DRAW_MS, easing: easings.emphasized })));
  }, [draw, reduce, wait]);
  return draw;
}

// Planned route as a light cased track, covered part as a strong line up to the rider, with both end stops.
export function RouteTrack({ points, progress, draw, origin, destination, rider, riderLabel, onRiderPress, label, stopDelay }: RouteTrackProps) {
  const { colors, isDark, spacing, radius, layout, shadow } = useTheme();
  const { world, zoom } = useMapFrame();
  const tones = useMemo(() => routeTones(colors, isDark), [colors, isDark]);
  const route = useMemo(() => buildRoute(points), [points]);
  const d = useMemo(() => pathData(points), [points]);
  const mid = useMemo(() => pointAt(route, 0.5), [route]);
  const fixed = useSharedValue(typeof progress === 'number' ? progress : 0);
  const full = useSharedValue(1);
  useEffect(() => {
    if (typeof progress === 'number') fixed.set(progress);
  }, [fixed, progress]);
  const prog = typeof progress === 'object' ? progress : fixed;
  const drawn = draw ?? full;
  const L = route.length;
  const scale = world.scale;
  const delay = stopDelay ?? durations.slow;

  const casing = useAnimatedProps(() => {
    const t = drawn.value;
    return { strokeWidth: CASING_PX / (scale * zoom.value), strokeDashoffset: L * (1 - t), strokeOpacity: t > 0.001 ? 1 : 0 };
  });
  const base = useAnimatedProps(() => {
    const t = drawn.value;
    return { strokeWidth: BASE_PX / (scale * zoom.value), strokeDashoffset: L * (1 - t), strokeOpacity: t > 0.001 ? 1 : 0 };
  });
  const covered = useAnimatedProps(() => {
    const t = Math.min(1, Math.max(0, Math.min(prog.value, drawn.value)));
    return { strokeWidth: PROGRESS_PX / (scale * zoom.value), strokeDashoffset: L * (1 - t), strokeOpacity: t > 0.001 ? 1 : 0 };
  });

  const first = points[0];
  const last = points[points.length - 1];
  const dash = [L, L];
  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <Svg width={world.width} height={world.height} viewBox={`0 0 ${world.width / scale} ${world.height / scale}`} style={StyleSheet.absoluteFill} pointerEvents="none">
        <AnimatedPath d={d} {...ROUND} stroke={tones.casing} strokeDasharray={dash} animatedProps={casing} />
        <AnimatedPath d={d} {...ROUND} stroke={tones.base} strokeDasharray={dash} animatedProps={base} />
        <AnimatedPath d={d} {...ROUND} stroke={tones.progress} strokeDasharray={dash} animatedProps={covered} />
      </Svg>
      {label ? (
        <MapAnchor x={mid.x} y={mid.y} width={CHIP.width} height={CHIP.height} pointerEvents="none">
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <View accessible accessibilityRole="text" accessibilityLabel={label} style={{ height: CHIP.height, justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radius.pill, backgroundColor: colors.text, borderWidth: layout.borderWidth, borderColor: colors.surface, ...shadow('sm') }}>
              <Text variant="caption" weight="bold" color="textInverse" numberOfLines={1} maxFontSizeMultiplier={1.2} tabular>
                {label}
              </Text>
            </View>
          </View>
        </MapAnchor>
      ) : null}
      {origin && first ? <RouteStopPin point={first} delay={delay} {...origin} /> : null}
      {destination && last ? <RouteStopPin point={last} delay={delay + 400} {...destination} /> : null}
      {rider ? <RouteRider route={route} progress={prog} draw={drawn} info={typeof rider === 'object' ? rider : undefined} label={riderLabel} onPress={onRiderPress} /> : null}
    </View>
  );
}
