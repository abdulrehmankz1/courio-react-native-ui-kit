import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View, type AccessibilityActionEvent, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { bearingDegrees, compassWord, distanceUnits, useA11y } from '@/accessibility';
import { IconButton, Row, Text, useTheme } from '@/design-system';
import { CityMap, cityMapViewBox, MapPin, mapPinGeometry } from '@/illustrations';
import { haptic, springs } from '@/motion';

const PIN_W = 44;
const PIN_H = (PIN_W * mapPinGeometry.viewBox[1]) / mapPinGeometry.viewBox[0];

export type MapPoint = { x: number; y: number };

// Map units moved per screen-reader action or arrow button.
export const PIN_NUDGE = 12;

const clampPin = (p: MapPoint): MapPoint => ({ x: Math.max(0, Math.min(cityMapViewBox[0], p.x)), y: Math.max(0, Math.min(cityMapViewBox[1], p.y)) });

// Where the pin sits relative to where it started, e.g. "North-east of the address".
export function pinPositionText(start: MapPoint, now: MapPoint) {
  if (distanceUnits(start, now) < 1) return 'On the address';
  const word = compassWord(bearingDegrees(start, now));
  return `${word.charAt(0).toUpperCase()}${word.slice(1)} of the address`;
}

const NUDGES = { north: { x: 0, y: -PIN_NUDGE }, south: { x: 0, y: PIN_NUDGE }, west: { x: -PIN_NUDGE, y: 0 }, east: { x: PIN_NUDGE, y: 0 } } as const;
type Nudge = keyof typeof NUDGES;

export type PinMapProps = { height?: number; value: MapPoint; onChange: (p: MapPoint) => void; caption?: string };

export function PinMap({ height = 220, value, onChange, caption }: PinMapProps) {
  const { colors, spacing, radius, isDark, illustration } = useTheme();
  const [width, setWidth] = useState(0);
  const [anchorY] = useState(value.y);
  const [origin] = useState(value);
  const { tapAlternatives } = useA11y();
  const scale = width / cityMapViewBox[0];
  const mapH = cityMapViewBox[1] * scale;
  const top = width ? Math.min(0, Math.max(height - mapH, height / 2 - anchorY * scale)) : 0;
  const pos = useSharedValue({ x: 0, y: 0 });
  const start = useSharedValue({ x: 0, y: 0 });
  const lift = useSharedValue(0);

  useEffect(() => {
    if (width) pos.set({ x: value.x * scale, y: value.y * scale + top });
  }, [pos, scale, top, value.x, value.y, width]);

  const commit = (sx: number, sy: number) => {
    onChange({ x: Math.round(sx / scale), y: Math.round((sy - top) / scale) });
    haptic('light');
  };

  const nudge = (dir: Nudge) => {
    onChange(clampPin({ x: value.x + NUDGES[dir].x, y: value.y + NUDGES[dir].y }));
    haptic('selection');
  };
  const onAction = (e: AccessibilityActionEvent) => {
    const name = e.nativeEvent.actionName;
    if (name === 'increment') nudge('north');
    else if (name === 'decrement') nudge('south');
    else if (name === 'north' || name === 'south' || name === 'west' || name === 'east') nudge(name);
  };

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: () => {
      start.set(pos.get());
      lift.set(withSpring(1, springs.snappy));
    },
    onUpdate: (e) => {
      const from = start.get();
      pos.set({
        x: Math.max(8, Math.min(width - 8, from.x + e.translationX)),
        y: Math.max(PIN_H, Math.min(height - 4, from.y + e.translationY)),
      });
    },
    onFinalize: () => {
      lift.set(withSpring(0, springs.bouncy));
      const end = pos.get();
      scheduleOnRN(commit, end.x, end.y);
    },
  });

  const pin = useAnimatedStyle(() => ({
    transform: [{ translateX: pos.value.x - PIN_W / 2 }, { translateY: pos.value.y - PIN_H - lift.value * 14 }, { scale: 1 + lift.value * 0.12 }],
  }));
  const shadowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(lift.value, [0, 1], [0.28, 0.12]),
    transform: [{ translateX: pos.value.x - 9 }, { translateY: pos.value.y - 3 }, { scaleX: interpolate(lift.value, [0, 1], [1, 0.6]) }],
  }));

  return (
    <View style={{ gap: spacing.sm }}>
      <GestureDetector gesture={pan}>
        <View
          onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Map pin. Drag to the exact entrance"
          accessibilityHint="Swipe up or down to move it north or south; use actions to move it east or west"
          accessibilityValue={{ text: pinPositionText(origin, value) }}
          accessibilityActions={[
            { name: 'increment', label: 'Move north' },
            { name: 'decrement', label: 'Move south' },
            { name: 'west', label: 'Move west' },
            { name: 'east', label: 'Move east' },
          ]}
          onAccessibilityAction={onAction}
          style={{ height, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.sunken, borderWidth: 1, borderColor: colors.line }}
        >
          {width > 0 ? (
            <>
              <View style={{ position: 'absolute', top, left: 0 }} pointerEvents="none">
                <CityMap width={width} height={mapH} variant={isDark ? 'dark' : 'light'} palette={illustration} />
              </View>
              <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: 18, height: 6, borderRadius: 3, backgroundColor: colors.shadow }, shadowStyle]} />
              <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: PIN_W, height: PIN_H, transformOrigin: 'bottom' }, pin]}>
                <MapPin width={PIN_W} palette={illustration} />
              </Animated.View>
            </>
          ) : null}
        </View>
      </GestureDetector>
      {tapAlternatives ? (
        <Row gap="sm" justify="center">
          <IconButton icon={ArrowLeft} label="Move pin west" variant="surface" onPress={() => nudge('west')} />
          <IconButton icon={ArrowUp} label="Move pin north" variant="surface" onPress={() => nudge('north')} />
          <IconButton icon={ArrowDown} label="Move pin south" variant="surface" onPress={() => nudge('south')} />
          <IconButton icon={ArrowRight} label="Move pin east" variant="surface" onPress={() => nudge('east')} />
        </Row>
      ) : null}
      {caption ? (
        <Text variant="footnote" color="textMuted" accessibilityLiveRegion="polite">
          {caption}
        </Text>
      ) : null}
    </View>
  );
}
