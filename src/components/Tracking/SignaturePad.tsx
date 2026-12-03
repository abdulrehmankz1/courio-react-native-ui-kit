import { Eraser, Undo2 } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedProps, useSharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { IconButton, Text, useTheme } from '@/design-system';
import { haptic } from '@/motion';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const EMPTY = 'M0 0';

export type SignaturePadProps = {
  strokes: readonly string[];
  onChange: (strokes: string[]) => void;
  height?: number;
  label?: string;
  placeholder?: string;
};

const r1 = (n: number) => {
  'worklet';
  return Math.round(n * 10) / 10;
};

export function SignaturePad({ strokes, onChange, height = 200, label = 'Signature', placeholder = 'Sign with your finger' }: SignaturePadProps) {
  const { colors, spacing, radius, layout } = useTheme();
  const [width, setWidth] = useState(0);
  const live = useSharedValue(EMPTY);
  const lastX = useSharedValue(0);
  const lastY = useSharedValue(0);
  const moved = useSharedValue(false);

  const latest = useRef({ strokes, onChange });
  useEffect(() => {
    latest.current = { strokes, onChange };
  });
  const commit = useCallback((d: string) => {
    haptic('selection');
    latest.current.onChange([...latest.current.strokes, d]);
  }, []);

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (e) => {
      lastX.value = e.x;
      lastY.value = e.y;
      moved.value = false;
      live.value = `M${r1(e.x)} ${r1(e.y)}`;
    },
    onUpdate: (e) => {
      const mx = (lastX.value + e.x) / 2;
      const my = (lastY.value + e.y) / 2;
      live.value = `${live.value} Q${r1(lastX.value)} ${r1(lastY.value)} ${r1(mx)} ${r1(my)}`;
      lastX.value = e.x;
      lastY.value = e.y;
      moved.value = true;
    },
    onFinalize: () => {
      if (live.value === EMPTY) return;
      const d = moved.value ? `${live.value} L${r1(lastX.value)} ${r1(lastY.value)}` : `${live.value} l0.1 0.1`;
      live.value = EMPTY;
      scheduleOnRN(commit, d);
    },
  });

  const liveProps = useAnimatedProps(() => ({ d: live.value }));
  const ink = { stroke: colors.text, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const empty = strokes.length === 0;

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="subhead" weight="semibold">
          {label}
        </Text>
        <View style={{ flexDirection: 'row' }}>
          <IconButton icon={Undo2} label="Undo last stroke" size="sm" disabled={empty} onPress={() => onChange(strokes.slice(0, -1))} />
          <IconButton icon={Eraser} label="Clear signature" size="sm" disabled={empty} onPress={() => onChange([])} />
        </View>
      </View>
      <GestureDetector gesture={pan}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={empty ? `${label}, empty. ${placeholder}` : `${label}, ${strokes.length} ${strokes.length === 1 ? 'stroke' : 'strokes'}`}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          style={{
            height,
            borderRadius: radius.lg,
            backgroundColor: colors.surface,
            borderWidth: layout.focusRingWidth,
            borderStyle: 'dashed',
            borderColor: empty ? colors.lineStrong : colors.primaryStrong,
            overflow: 'hidden',
          }}
        >
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end', padding: spacing.xl, paddingBottom: spacing.xxl }]}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }}>
              <Text variant="title3" color="textSubtle">
                ×
              </Text>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.lineStrong, marginBottom: spacing.xs }} />
            </View>
            {empty ? (
              <Text variant="footnote" color="textSubtle" align="center" style={{ marginTop: spacing.sm }}>
                {placeholder}
              </Text>
            ) : null}
          </View>
          {width > 0 ? (
            <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
              {strokes.map((d, i) => (
                <Path key={i} d={d} {...ink} />
              ))}
              <AnimatedPath d={EMPTY} animatedProps={liveProps} {...ink} />
            </Svg>
          ) : null}
        </View>
      </GestureDetector>
    </View>
  );
}
