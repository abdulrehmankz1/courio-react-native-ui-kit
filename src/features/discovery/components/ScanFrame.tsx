import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import Animated, { interpolate, interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { useTheme, withAlpha } from '@/design-system';
import { useLoop, useSpringValue, useTimingValue } from '@/motion';

const ARM = 34;
const STROKE = 5;
const RADIUS = 18;
const QR_N = 21;

// A deterministic, decorative QR-like grid with the three finder squares, so the mock camera has something to read.
const QR_BITS = Array.from({ length: QR_N * QR_N }, (_, i) => {
  const x = i % QR_N;
  const y = Math.floor(i / QR_N);
  const finder = (fx: number, fy: number) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7;
  if (finder(0, 0) || finder(QR_N - 7, 0) || finder(0, QR_N - 7)) {
    const lx = x >= QR_N - 7 ? x - (QR_N - 7) : x;
    const ly = y >= QR_N - 7 ? y - (QR_N - 7) : y;
    return lx === 0 || ly === 0 || lx === 6 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4);
  }
  return ((x * 7 + y * 13 + x * y) % 5) < 2;
});

function ParcelLabel({ width }: { width: number }) {
  const { illustration: p, radius, spacing } = useTheme();
  const cell = (width - spacing.lg * 2) / QR_N;
  return (
    <View style={{ width, padding: spacing.lg, borderRadius: radius.md, backgroundColor: p.kraftLight, opacity: 0.92, transform: [{ rotate: '-4deg' }] }} importantForAccessibility="no-hide-descendants">
      <View style={{ padding: spacing.sm, borderRadius: radius.xs, backgroundColor: p.paper }}>
        <Svg width={cell * QR_N - spacing.sm * 2} height={cell * QR_N - spacing.sm * 2} viewBox={`0 0 ${QR_N} ${QR_N}`}>
          {QR_BITS.map((on, i) => (on ? <Rect key={i} x={i % QR_N} y={Math.floor(i / QR_N)} width={1.02} height={1.02} fill={p.ink} /> : null))}
        </Svg>
      </View>
      <View style={{ marginTop: spacing.sm, height: 6, width: '70%', borderRadius: 3, backgroundColor: p.kraftDeep }} />
      <View style={{ marginTop: spacing.xs, height: 6, width: '45%', borderRadius: 3, backgroundColor: p.kraftDeep }} />
    </View>
  );
}

type Corner = 'tl' | 'tr' | 'bl' | 'br';

function Bracket({ corner, done }: { corner: Corner; done: ReturnType<typeof useTimingValue> }) {
  const { colors } = useTheme();
  const top = corner[0] === 't';
  const left = corner[1] === 'l';
  // audit-tokens-ignore: brackets sit on the dark camera view, where the vivid brand reads best
  const style = useAnimatedStyle(() => ({ borderColor: interpolateColor(done.value, [0, 1], [colors.primary, colors.success]) }));
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: ARM,
          height: ARM,
          [top ? 'top' : 'bottom']: 0,
          [left ? 'left' : 'right']: 0,
          borderTopWidth: top ? STROKE : 0,
          borderBottomWidth: top ? 0 : STROKE,
          borderLeftWidth: left ? STROKE : 0,
          borderRightWidth: left ? 0 : STROKE,
          borderTopLeftRadius: top && left ? RADIUS : 0,
          borderTopRightRadius: top && !left ? RADIUS : 0,
          borderBottomLeftRadius: !top && left ? RADIUS : 0,
          borderBottomRightRadius: !top && !left ? RADIUS : 0,
        },
        style,
      ]}
    />
  );
}

export type ScanFrameProps = { size: number; detected: boolean };

export function ScanFrame({ size, detected }: ScanFrameProps) {
  const { colors } = useTheme();
  const sweep = useLoop({ duration: 1900, reverse: true, enabled: !detected });
  const breathe = useLoop({ duration: 1600, reverse: true, enabled: !detected });
  const done = useTimingValue(detected ? 1 : 0, 'base');
  const lock = useSpringValue(detected ? 0.92 : 1, 'bouncy');
  const frame = useAnimatedStyle(() => ({ transform: [{ scale: lock.value * interpolate(breathe.value, [0, 1], [1, 1.03]) }] }));
  const line = useAnimatedStyle(() => ({ opacity: 1 - done.value, transform: [{ translateY: sweep.value * (size - 24) }] }));
  const glow = withAlpha(colors.primary, 0.55);
  return (
    <Animated.View style={[{ width: size, height: size }, frame]} accessibilityRole="image" accessibilityLabel={detected ? 'Code detected' : 'Point the camera at the parcel label'}>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: RADIUS, backgroundColor: withAlpha(colors.onIsland, 0.05), alignItems: 'center', justifyContent: 'center' }}>
        <ParcelLabel width={size * 0.64} />
      </View>
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <Bracket key={c} corner={c} done={done} />
      ))}
      <Animated.View style={[{ position: 'absolute', left: 14, right: 14, top: 12, height: 24 }, line]}>
        {/* audit-tokens-ignore: decorative scan glow */}
        <LinearGradient colors={[withAlpha(colors.primary, 0), glow, withAlpha(colors.primary, 0)]} style={{ flex: 1 }} />
        {/* audit-tokens-ignore: decorative scan line */}
        <View style={{ position: 'absolute', left: 0, right: 0, top: 11, height: 2, borderRadius: 1, backgroundColor: colors.primary }} />
      </Animated.View>
    </Animated.View>
  );
}
