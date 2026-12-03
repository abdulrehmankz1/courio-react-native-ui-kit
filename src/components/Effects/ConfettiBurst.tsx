import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';

import { useTheme } from '@/design-system';
import { easings, useReduceMotion } from '@/motion';

export type ConfettiShape = 'fountain' | 'ring';

export type ConfettiBurstProps = {
  // `true` plays once on mount; a number replays every time it changes (0 stays idle).
  burst: boolean | number;
  // `fountain` shoots up and falls (success screens); `ring` bursts evenly around the centre (inline rewards).
  shape?: ConfettiShape;
  count?: number;
  delay?: number;
  spread?: number;
  duration?: number;
};

const SHAPES: Record<ConfettiShape, { count: number; spread: number; duration: number; gravity: number }> = {
  fountain: { count: 22, spread: 220, duration: 1700, gravity: 1.1 },
  ring: { count: 26, spread: 130, duration: 1100, gravity: 0.7 },
};

const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function Piece({ t, i, count, shape, spread, color }: { t: SharedValue<number>; i: number; count: number; shape: ConfettiShape; spread: number; color: string }) {
  const angle = shape === 'ring' ? (i / count) * Math.PI * 2 + rand(i, 1) * 0.5 : (-90 + (rand(i, 1) - 0.5) * 150) * (Math.PI / 180);
  const reach = spread * (0.55 + rand(i, 2) * 0.45);
  const fall = spread * SHAPES[shape].gravity;
  const spin = (rand(i, 3) - 0.5) * 800;
  const round = i % 3 === 0;
  const w = round ? 8 : 6 + rand(i, 4) * 6;
  const h = round ? 8 : 4;
  const style = useAnimatedStyle(() => {
    const p = t.value;
    return {
      opacity: interpolate(p, [0, 0.06, 0.7, 1], [0, 1, 1, 0]),
      transform: [{ translateX: Math.cos(angle) * reach * p }, { translateY: Math.sin(angle) * reach * p + fall * p * p }, { rotate: `${spin * p}deg` }, { scale: interpolate(p, [0, 0.12, 1], [0.4, 1, 0.8]) }],
    };
  });
  return <Animated.View style={[{ position: 'absolute', width: w, height: h, borderRadius: round ? h / 2 : 1.5, backgroundColor: color }, style]} />;
}

export function ConfettiBurst({ burst, shape = 'fountain', count, delay = 0, spread, duration }: ConfettiBurstProps) {
  const { illustration: p } = useTheme();
  const reduce = useReduceMotion();
  const t = useSharedValue(0);
  const preset = SHAPES[shape];
  const pieces = count ?? preset.count;
  const palette = [p.primary, p.sun, p.mint, p.sky, p.berry, p.primaryLight];

  useEffect(() => {
    if (!burst || reduce) return;
    t.value = 0;
    t.value = withDelay(delay, withTiming(1, { duration: duration ?? preset.duration, easing: easings.decelerate }));
  }, [burst, delay, duration, preset.duration, reduce, t]);

  if (reduce) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: pieces }, (_, i) => (
        <Piece key={i} t={t} i={i} count={pieces} shape={shape} spread={spread ?? preset.spread} color={palette[i % palette.length]} />
      ))}
    </View>
  );
}
