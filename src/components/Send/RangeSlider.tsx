import { useEffect, useRef, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Text, useIsRTL, useTheme } from '@/design-system';
import { haptic, springs } from '@/motion';

export type RangeSliderProps = {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label: string;
  format?: (value: number) => string;
  marks?: readonly number[];
  tone?: 'primary' | 'danger';
};

const THUMB = 28;
const HEIGHT = 44;

const snap = (v: number, min: number, max: number, step: number) => Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min));

export function RangeSlider({ value, onChange, min, max, step = 1, label, format = String, marks, tone = 'primary' }: RangeSliderProps) {
  const { colors, spacing, shadow } = useTheme();
  const [width, setWidth] = useState(0);
  const rtl = useIsRTL();
  const track = Math.max(1, width - THUMB);
  const ratio = (value - min) / (max - min);
  const x = useSharedValue(0);
  const pressed = useSharedValue(0);
  const dragging = useSharedValue(false);
  const last = useRef(value);
  const accent = tone === 'danger' ? colors.danger : colors.primaryStrong;

  useEffect(() => {
    if (!dragging.get()) x.set(withSpring(ratio * track, springs.snappy));
  }, [dragging, ratio, track, x]);

  const emit = (raw: number) => {
    const next = Math.round(snap(min + raw * (max - min), min, max, step) * 1000) / 1000;
    if (next === last.current) return;
    last.current = next;
    haptic('selection');
    onChange(next);
  };

  const pan = usePanGesture({
    activeOffsetX: [-3, 3],
    failOffsetY: [-12, 12],
    onActivate: (e) => {
      dragging.set(true);
      pressed.set(withSpring(1, springs.press));
      x.set(Math.min(track, Math.max(0, (rtl ? width - e.x : e.x) - THUMB / 2)));
      scheduleOnRN(emit, x.get() / track);
    },
    onUpdate: (e) => {
      x.set(Math.min(track, Math.max(0, (rtl ? width - e.x : e.x) - THUMB / 2)));
      scheduleOnRN(emit, x.get() / track);
    },
    onFinalize: () => {
      const steps = (max - min) / step;
      dragging.set(false);
      x.set(withSpring((Math.round((x.get() / track) * steps) / steps) * track, springs.snappy));
      pressed.set(withSpring(0, springs.press));
    },
  });

  useEffect(() => {
    last.current = value;
  }, [value]);

  const fill = useAnimatedStyle(() => ({ width: x.value + THUMB / 2 }));
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * (rtl ? -1 : 1) }, { scale: 1 + pressed.value * 0.18 }] }));

  const nudge = (dir: 1 | -1) => onChange(snap(value + dir * step, min, max, step));

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value, text: format(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      style={{ gap: spacing.xs }}
    >
      <GestureDetector gesture={pan}>
        <View testID="range-track" onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} style={{ height: HEIGHT, justifyContent: 'center' }}>
          <View style={{ marginHorizontal: THUMB / 2, height: 6, borderRadius: 3, backgroundColor: colors.sunken }} />
          <Animated.View style={[{ position: 'absolute', start: 0, height: 6, borderRadius: 3, backgroundColor: accent }, fill]} />
          <Animated.View
            testID="range-thumb"
            style={[
              { position: 'absolute', start: 0, width: THUMB, height: THUMB, borderRadius: THUMB / 2, backgroundColor: colors.thumb, borderWidth: 6, borderColor: accent, ...shadow('md') },
              thumb,
            ]}
          />
        </View>
      </GestureDetector>
      {marks ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.xxs }}>
          {marks.map((m) => (
            <Text key={m} variant="caption" color="textSubtle" tabular>
              {format(m)}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}
