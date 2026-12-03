import { Flag, Package } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { Icon, Text, useTheme } from '@/design-system';
import { MapPin, mapPinGeometry } from '@/illustrations';
import { springs, useReduceMotion } from '@/motion';

import { MapAnchor } from './MapAnchor';
import type { Point } from './map-math';

const PIN_W = 32;
const PIN_H = (PIN_W * mapPinGeometry.viewBox[1]) / mapPinGeometry.viewBox[0];
const PIN_TIP = { x: PIN_W / 2, y: (PIN_H * mapPinGeometry.tip.y) / mapPinGeometry.viewBox[1] };
const PIN_HEAD = (PIN_W * 24) / 48;
const DOT = 22;
const TAG_H = 22;
const TAG_W = 170;

export const ROUTE_PIN_HEIGHT = PIN_H;

export type RouteStopKind = 'pickup' | 'drop' | 'start';

// One end of a route: `label` is the address (spoken), `title` the tag text, `caption` e.g. a departure time.
export type RouteStop = { kind: RouteStopKind; label?: string; title?: string; caption?: string };

const DEFAULT_TITLE: Record<RouteStopKind, string> = { pickup: 'Pickup', drop: 'Drop-off', start: 'Started here' };

export type RouteStopPinProps = RouteStop & { point: Point; delay?: number };

export function RouteStopPin({ point, kind, label, title, caption, delay = 0 }: RouteStopPinProps) {
  const { colors, spacing, radius, layout, illustration, shadow } = useTheme();
  const reduce = useReduceMotion();
  const drop = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) drop.set(1);
    else drop.set(withDelay(delay, withSpring(1, springs.bouncy)));
  }, [delay, drop, reduce]);
  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, drop.value * 2), transform: [{ translateY: interpolate(drop.value, [0, 1], [-24, 0]) }] }));
  const head = title ?? DEFAULT_TITLE[kind];
  const dot = kind === 'start';
  const markW = dot ? DOT : PIN_W;
  const markH = dot ? DOT : PIN_H;
  const origin = dot ? { x: DOT / 2, y: DOT / 2 } : PIN_TIP;
  const tagTop = dot ? DOT / 2 - TAG_H / 2 : PIN_HEAD - TAG_H / 2;
  const spoken = [label ? `${head}: ${label}` : head, caption].filter(Boolean).join(', ');
  return (
    <MapAnchor x={point.x} y={point.y} width={markW + TAG_W} height={markH} origin={origin} pointerEvents="none">
      <Animated.View style={style} accessible accessibilityRole="image" accessibilityLabel={spoken}>
        <View style={{ position: 'absolute', left: markW - spacing.xs, top: tagTop, maxWidth: TAG_W, height: TAG_H, justifyContent: 'center', paddingHorizontal: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: layout.borderWidth, borderColor: colors.line, ...shadow('sm') }}>
          <Text variant="caption" weight="bold" color={kind === 'pickup' ? 'successText' : kind === 'drop' ? 'primaryText' : 'text'} numberOfLines={1} maxFontSizeMultiplier={1.2}>
            {head}
            {caption ? (
              <Text variant="caption" color="textMuted" maxFontSizeMultiplier={1.2}>
                {` · ${caption}`}
              </Text>
            ) : null}
          </Text>
        </View>
        {dot ? (
          <View style={{ width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: colors.text, borderWidth: 3, borderColor: colors.surface, ...shadow('sm') }} />
        ) : (
          <>
            <MapPin kind={kind === 'pickup' ? 'pickup' : 'drop'} width={PIN_W} palette={illustration} />
            <View style={{ position: 'absolute', top: PIN_HEAD - 6, left: PIN_W / 2 - 6, width: 12, height: 12, alignItems: 'center', justifyContent: 'center' }}>
              <Icon icon={kind === 'pickup' ? Package : Flag} size={10} color={kind === 'pickup' ? 'success' : 'primary'} strokeWidth={2.6} />
            </View>
          </>
        )}
      </Animated.View>
    </MapAnchor>
  );
}
