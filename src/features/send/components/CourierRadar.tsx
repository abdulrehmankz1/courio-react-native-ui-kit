import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';

import { useTheme } from '@/design-system';
import { avatars, MapPin } from '@/illustrations';
import { springs, useLoop, useReduceMotion } from '@/motion';

const ORBITS = [
  { radius: 0.36, offset: 0.2, size: 52 },
  { radius: 0.44, offset: 2.1, size: 40 },
  { radius: 0.3, offset: 3.4, size: 36 },
  { radius: 0.46, offset: 4.4, size: 44 },
] as const;

const TAU = Math.PI * 2;

function Ring({ t, phase, size }: { t: SharedValue<number>; phase: number; size: number }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const p = (t.value + phase) % 1;
    return { opacity: interpolate(p, [0, 0.2, 1], [0, 0.45, 0]), transform: [{ scale: interpolate(p, [0, 1], [0.25, 1]) }] };
  });
  return <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primarySoft }, style]} />;
}

function Orbiter({ index, angle, match, size }: { index: number; angle: SharedValue<number>; match: SharedValue<number>; size: number }) {
  const { colors, illustration, shadow } = useTheme();
  const o = ORBITS[index];
  const Face = avatars[index % avatars.length];
  const chosen = index === 0;
  const style = useAnimatedStyle(() => {
    const a = angle.value * (index % 2 ? -0.8 : 1) + o.offset;
    const r = size * o.radius;
    const m = match.value;
    const x = Math.cos(a) * r * (chosen ? 1 - m : 1 + m * 0.3);
    const y = Math.sin(a) * r * (chosen ? 1 - m : 1 + m * 0.3);
    return {
      opacity: chosen ? 1 : 1 - m,
      transform: [{ translateX: x }, { translateY: y }, { scale: chosen ? 1 + m * 1.1 : 1 - m * 0.5 }],
    };
  });
  return (
    <Animated.View style={[{ position: 'absolute', width: o.size, height: o.size, borderRadius: o.size / 2, borderWidth: 3, borderColor: colors.surface, overflow: 'hidden', backgroundColor: colors.peach, zIndex: chosen ? 2 : 1, ...shadow('md') }, style]}>
      <Face size={o.size - 6} palette={illustration} style={{ alignSelf: 'center' }} />
    </Animated.View>
  );
}

export type CourierRadarProps = { matched: boolean; size?: number };

export function CourierRadar({ matched, size = 300 }: CourierRadarProps) {
  const { colors, illustration } = useTheme();
  const reduce = useReduceMotion();
  const pulse = useLoop({ duration: 2400, enabled: !matched });
  const angle = useSharedValue(0);
  const match = useSharedValue(0);

  useEffect(() => {
    if (reduce || matched) {
      cancelAnimation(angle);
      return;
    }
    angle.set(withRepeat(withTiming(angle.value + TAU, { duration: 16000, easing: Easing.linear }), -1));
    return () => cancelAnimation(angle);
  }, [angle, matched, reduce]);

  useEffect(() => {
    match.set(matched ? (reduce ? withTiming(1, { duration: 1 }) : withSpring(1, springs.gentle)) : 0);
  }, [match, matched, reduce]);

  const pin = useAnimatedStyle(() => ({ opacity: 1 - match.value, transform: [{ scale: 1 - match.value * 0.4 }] }));

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={matched ? 'Courier found' : 'Searching for couriers nearby'} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: colors.line }} />
      <View style={{ position: 'absolute', width: size * 0.62, height: size * 0.62, borderRadius: size, borderWidth: 1, borderColor: colors.line }} />
      {[0, 1 / 3, 2 / 3].map((phase) => (
        <Ring key={phase} t={pulse} phase={phase} size={size} />
      ))}
      <Animated.View style={pin}>
        <MapPin width={40} palette={illustration} />
      </Animated.View>
      {ORBITS.map((_, i) => (
        <Orbiter key={i} index={i} angle={angle} match={match} size={size} />
      ))}
    </View>
  );
}
