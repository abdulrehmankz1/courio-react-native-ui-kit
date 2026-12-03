import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { useTheme } from '@/design-system';
import { SpeedLines, TruckBody, truckGeometry, Wheel } from '@/illustrations';
import { useLoop } from '@/motion';

const [TW, TH] = truckGeometry.viewBox;
const DASH = 18;

function Spin({ size, duration, children, style }: { size: number; duration: number; children: ReactNode; style?: ViewStyle }) {
  const t = useLoop({ duration });
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${t.value * 360}deg` }] }));
  return <Animated.View style={[{ position: 'absolute', width: size, height: size }, style, spin]}>{children}</Animated.View>;
}

export function TruckLoader({ width = 220 }: { width?: number }) {
  const { illustration, colors, radius } = useTheme();
  const s = width / TW;
  const height = TH * s;
  const bob = useLoop({ duration: 340, reverse: true });
  const road = useLoop({ duration: 420 });
  const streak = useLoop({ duration: 640, reverse: true });

  const body = useAnimatedStyle(() => ({ transform: [{ translateY: -bob.value * 2.2 * s }] }));
  const dashes = useAnimatedStyle(() => ({ transform: [{ translateX: -road.value * DASH * 2 }] }));
  const lines = useAnimatedStyle(() => ({ opacity: interpolate(streak.value, [0, 1], [0.45, 1]), transform: [{ translateX: interpolate(streak.value, [0, 1], [6, -6]) }] }));

  return (
    <View style={{ width: width + 40 * s, height: height + 22 * s, alignItems: 'flex-end' }} accessible accessibilityRole="progressbar" accessibilityLabel="Loading">
      <Animated.View style={[{ position: 'absolute', left: 0, top: height * 0.36, width: 64 * s, height: 38 * s }, lines]}>
        <SpeedLines width={64 * s} height={38 * s} palette={illustration} />
      </Animated.View>
      <View style={{ width, height }}>
        <Animated.View style={[{ width, height }, body]}>
          <TruckBody width={width} height={height} palette={illustration} />
        </Animated.View>
        {truckGeometry.wheels.map((w) => (
          <Spin key={w.cx} size={40 * s} duration={520} style={{ left: (w.cx - 20) * s, top: (w.cy - 20) * s }}>
            <Wheel size={40 * s} palette={illustration} />
          </Spin>
        ))}
      </View>
      <View style={{ width: width + 40 * s, height: 4, marginTop: 10 * s, overflow: 'hidden', borderRadius: radius.pill, backgroundColor: colors.line }}>
        <Animated.View style={[{ flexDirection: 'row', gap: DASH }, dashes]}>
          {Array.from({ length: Math.ceil((width + 40 * s) / (DASH * 2)) + 2 }, (_, i) => (
            <View key={i} style={{ width: DASH, height: 4, borderRadius: 2, backgroundColor: colors.lineStrong }} />
          ))}
        </Animated.View>
      </View>
    </View>
  );
}
