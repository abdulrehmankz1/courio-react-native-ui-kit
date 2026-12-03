import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';

import { Text, useTheme } from '@/design-system';
import { CourierMarker } from '@/illustrations';
import { easings, haptic, springs, useEntering, useExiting, usePressScale, usePulse, useReduceMotion } from '@/motion';

import { useCounterScale, useMapFrame } from './MapContext';
import { pointAt, routeHeadingAt, turnDelta, type RoutePath } from './route-geometry';

const MARKER = 46;
const HINT_DELAY = 1800;
const HINT_MS = 1100;

export type CourierInfo = { name: string; vehicle: string; detail: string };

export type RouteRiderProps = { route: RoutePath; progress: SharedValue<number>; draw: SharedValue<number>; info?: CourierInfo; label?: string; onPress?: () => void };

// Opacity of the rider once the drawn line has reached it.
export function riderShown(draw: number, progress: number) {
  'worklet';
  return Math.min(1, Math.max(0, (draw - progress) * 12 + 1));
}

// Two soft rings once after the route draws in, hinting the marker can be tapped; reduce motion skips it.
function useTapHint(enabled: boolean) {
  const reduce = useReduceMotion();
  const hint = useSharedValue(1);
  useEffect(() => {
    if (!enabled || reduce) return;
    hint.set(0);
    hint.set(withDelay(HINT_DELAY, withRepeat(withTiming(1, { duration: HINT_MS, easing: easings.decelerate }), 2, false)));
  }, [enabled, reduce, hint]);
  return hint;
}

// Bike marker riding the head of the progress line, turned along the route; `onPress` makes it open rider details.
export function RouteRider({ route, progress, draw, info, label = 'Courier', onPress }: RouteRiderProps) {
  const { colors, spacing, radius, shadow, layout, illustration } = useTheme();
  const { world } = useMapFrame();
  const reduce = useReduceMotion();
  const entering = useEntering();
  const exiting = useExiting();
  const pulse = usePulse(true, 2000);
  const hint = useTapHint(!!onPress);
  const press = usePressScale();
  const counter = useCounterScale();
  const [open, setOpen] = useState(false);
  const heading = useSharedValue(0);
  useAnimatedReaction(
    () => routeHeadingAt(route, progress.value),
    (target, previous) => {
      const next = previous === null ? target : heading.value + turnDelta(heading.value, target);
      heading.value = reduce || previous === null ? next : withSpring(next, springs.gentle);
    },
  );
  const position = useAnimatedStyle(() => {
    const pt = pointAt(route, progress.value);
    return { opacity: riderShown(draw.value, progress.value), transform: [{ translateX: pt.x * world.scale - MARKER / 2 }, { translateY: pt.y * world.scale - MARKER / 2 }] };
  });
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: 0.6 + riderShown(draw.value, progress.value) * 0.4 }] }));
  const rotate = useAnimatedStyle(() => ({ transform: [{ rotate: `${heading.value}deg` }] }));
  const ring = useAnimatedStyle(() => ({ opacity: interpolate(pulse.value, [0, 1], [0.35, 0]), transform: [{ scale: interpolate(pulse.value, [0, 1], [0.9, 2.1]) }] }));
  const hintRing = useAnimatedStyle(() => ({ opacity: interpolate(hint.value, [0, 1], [0.7, 0]), transform: [{ scale: interpolate(hint.value, [0, 1], [1, 1.9]) }] }));
  const tappable = !!onPress || !!info;
  const handlePress = () => {
    if (onPress) {
      haptic('light');
      onPress();
      return;
    }
    haptic('selection');
    setOpen((o) => !o);
  };
  const name = info?.name ?? label;
  return (
    <Animated.View pointerEvents="box-none" style={[styles.abs, { width: MARKER, height: MARKER }, position]}>
      <Animated.View pointerEvents="box-none" style={[{ width: MARKER, height: MARKER }, counter]}>
        {open && info && !onPress ? (
          <Animated.View
            entering={entering(0, 'zoom')}
            exiting={exiting}
            pointerEvents="none"
            style={{ position: 'absolute', bottom: MARKER + spacing.xs, left: MARKER / 2 - 90, width: 180, alignItems: 'center' }}
          >
            <View style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md, backgroundColor: colors.elevated, borderWidth: layout.borderWidth, borderColor: colors.line, ...shadow('md') }}>
              <Text variant="footnote" weight="bold" numberOfLines={1}>
                {info.name}
              </Text>
              <Text variant="caption" color="textMuted" numberOfLines={1}>
                {info.vehicle}
              </Text>
              <Text variant="caption" color="primaryText" numberOfLines={1} tabular>
                {info.detail}
              </Text>
            </View>
          </Animated.View>
        ) : null}
        <Pressable
          onPress={tappable ? handlePress : undefined}
          onPressIn={onPress ? press.onPressIn : undefined}
          onPressOut={onPress ? press.onPressOut : undefined}
          disabled={!tappable}
          accessibilityRole={tappable ? 'button' : 'image'}
          accessibilityLabel={onPress ? `Rider details, ${name}` : info ? `${info.name}, ${info.detail}` : label}
          accessibilityState={info && !onPress ? { expanded: open } : undefined}
          accessibilityHint={onPress ? 'Opens rider details' : info ? 'Shows courier details' : undefined}
          hitSlop={layout.hitSlop}
          style={{ width: MARKER, height: MARKER }}
        >
          <Animated.View style={[pop, press.animatedStyle]}>
            <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: MARKER / 2, backgroundColor: colors.primaryStrong }, ring]} />
            {onPress ? <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: MARKER / 2, borderWidth: 2, borderColor: colors.primaryStrong }, hintRing]} /> : null}
            <Animated.View style={rotate}>
              <CourierMarker size={MARKER} palette={illustration} />
            </Animated.View>
          </Animated.View>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ abs: { position: 'absolute', left: 0, top: 0 } });
