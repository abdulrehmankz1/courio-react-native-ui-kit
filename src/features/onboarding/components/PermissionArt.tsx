import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/design-system';
import { LocationSceneBase, LocationScenePin, locationSceneGeometry, NotificationSceneBase, NotificationSceneBell, notificationSceneGeometry } from '@/illustrations';
import { durations, easings, springs, usePulse, useReduceMotion } from '@/motion';

const [VW, VH] = locationSceneGeometry.viewBox;

function useArtSize(maxWidth = 300) {
  const width = Math.min(maxWidth, 300);
  return { width, height: (width * VH) / VW, s: width / VW };
}

function PulseRing({ t, offset, s }: { t: ReturnType<typeof usePulse>; offset: number; s: number }) {
  const { colors } = useTheme();
  const { pulseCenter, pulseRadius } = locationSceneGeometry;
  const r = pulseRadius.to * s;
  const style = useAnimatedStyle(() => {
    const p = (t.value + offset) % 1;
    return { opacity: interpolate(p, [0, 0.15, 1], [0, 0.55, 0]), transform: [{ scaleX: interpolate(p, [0, 1], [pulseRadius.from / pulseRadius.to, 1]) }, { scaleY: interpolate(p, [0, 1], [pulseRadius.from / pulseRadius.to, 1]) }] };
  });
  return (
    <Animated.View
      style={[
        { position: 'absolute', left: pulseCenter.x * s - r, top: pulseCenter.y * s - r * 0.38, width: r * 2, height: r * 0.76, borderRadius: r, borderWidth: 2, borderColor: colors.primary },
        style,
      ]}
    />
  );
}

export function LocationArt() {
  const { illustration } = useTheme();
  const reduce = useReduceMotion();
  const { width, height, s } = useArtSize();
  const drop = useSharedValue(reduce ? 1 : 0);
  const [landed, setLanded] = useState(reduce);
  const pulse = usePulse(landed, durations.ambient);

  useEffect(() => {
    if (reduce) return;
    drop.value = withDelay(durations.slow, withSpring(1, springs.bouncy));
    const id = setTimeout(() => setLanded(true), durations.slow + durations.slower);
    return () => clearTimeout(id);
  }, [drop, reduce]);

  const pin = useAnimatedStyle(() => ({ opacity: interpolate(drop.value, [0, 0.2], [0, 1], 'clamp'), transform: [{ translateY: interpolate(drop.value, [0, 1], [-110 * s, 0]) }] }));
  return (
    <View style={{ width, height }} accessible accessibilityRole="image" accessibilityLabel="A map with a location pin">
      <LocationSceneBase width={width} height={height} palette={illustration} />
      <PulseRing t={pulse} offset={0} s={s} />
      <PulseRing t={pulse} offset={0.5} s={s} />
      <Animated.View style={[StyleSheet.absoluteFill, pin]}>
        <LocationScenePin width={width} height={height} palette={illustration} />
      </Animated.View>
    </View>
  );
}

export function NotificationArt() {
  const { illustration } = useTheme();
  const reduce = useReduceMotion();
  const { width, height, s } = useArtSize();
  const swing = useSharedValue(0);
  const pivotY = (notificationSceneGeometry.bellPivot.y - VH / 2) * s;

  useEffect(() => {
    if (reduce) return;
    const t = (to: number, k = 1) => withTiming(to, { duration: durations.fast * k, easing: easings.inOut });
    swing.value = withDelay(
      durations.slow,
      withRepeat(withSequence(t(16, 1.2), t(-12), t(8), t(-5), t(2), t(0), withTiming(0, { duration: durations.ambient })), 3),
    );
  }, [reduce, swing]);

  const bell = useAnimatedStyle(() => ({ transform: [{ translateY: pivotY }, { rotate: `${swing.value}deg` }, { translateY: -pivotY }] }));
  return (
    <View style={{ width, height }} accessible accessibilityRole="image" accessibilityLabel="A ringing notification bell">
      <NotificationSceneBase width={width} height={height} palette={illustration} />
      <Animated.View style={[StyleSheet.absoluteFill, bell]}>
        <NotificationSceneBell width={width} height={height} palette={illustration} />
      </Animated.View>
    </View>
  );
}
