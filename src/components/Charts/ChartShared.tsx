import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { G, Line } from 'react-native-svg';

import { Text, useTheme } from '@/design-system';
import { easings, haptic, useReduceMotion, useSpringValue } from '@/motion';

import type { ChartPoint } from './chart-utils';

export type ChartBaseProps = {
  data: readonly ChartPoint[];
  accessibilityLabel: string;
  height?: number;
  selectedIndex?: number;
  onSelect?: (index: number) => void;
  formatValue?: (value: number) => string;
};

export const TOOLTIP_ROOM = 44;
const TOOLTIP_WIDTH = 64;

export const defaultFormat = (v: number) => String(Math.round(v * 100) / 100);

export function useChartWidth() {
  const [width, setWidth] = useState(0);
  return { width, onLayout: (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width)) };
}

export function useGrow(key: string, duration = 800) {
  const p = useSharedValue(0);
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) {
      p.value = 1;
      return;
    }
    p.value = 0;
    p.value = withTiming(1, { duration, easing: easings.decelerate });
  }, [duration, key, p, reduce]);
  return p;
}

export function useSelection(initial: number, controlled?: number, onSelect?: (i: number) => void) {
  const [inner, setInner] = useState(initial);
  const index = controlled ?? inner;
  return {
    index,
    select: (i: number) => {
      if (i !== index) haptic('selection');
      setInner(i);
      onSelect?.(i);
    },
  };
}

export function ChartGrid({ width, height, lines = 3 }: { width: number; height: number; lines?: number }) {
  const { colors } = useTheme();
  return (
    <G>
      {Array.from({ length: lines + 1 }, (_, i) => {
        const y = (i / lines) * height;
        return <Line key={i} x1={0} x2={width} y1={y} y2={y} stroke={colors.line} strokeWidth={1} strokeDasharray={i === lines ? undefined : '3 5'} />;
      })}
    </G>
  );
}

type TooltipProps = { x: number; y: number; width: number; label: string; value: string };

export function ChartTooltip({ x, y, width, label, value }: TooltipProps) {
  const { colors, spacing, radius } = useTheme();
  const left = Math.min(Math.max(0, x - TOOLTIP_WIDTH / 2), Math.max(0, width - TOOLTIP_WIDTH));
  const tx = useSpringValue(left, 'snappy');
  const ty = useSpringValue(y, 'snappy');
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: tx.value }, { translateY: ty.value }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, minWidth: TOOLTIP_WIDTH, alignItems: 'center' }, style]}>
      <View style={{ minWidth: TOOLTIP_WIDTH, backgroundColor: colors.text, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, alignItems: 'center' }}>
        <Text variant="caption" style={{ color: colors.textInverse }} numberOfLines={1}>
          {value}
        </Text>
        <Text variant="caption" style={{ color: colors.textInverse, opacity: 0.7 }} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Animated.View>
  );
}

type HitProps = { data: readonly ChartPoint[]; selected: number; label: string; format: (v: number) => string; onSelect: (i: number) => void };

export function ChartHitAreas({ data, selected, label, format, onSelect }: HitProps) {
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, flexDirection: 'row' }}>
      {data.map((d, i) => (
        <Pressable
          key={d.label}
          accessibilityRole="button"
          accessibilityLabel={`${d.label}: ${format(d.value)}`}
          accessibilityHint={label}
          accessibilityState={{ selected: i === selected }}
          onPress={() => onSelect(i)}
          style={{ flex: 1 }}
        />
      ))}
    </View>
  );
}

export function ChartAxisLabels({ data, selected }: { data: readonly ChartPoint[]; selected: number }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', marginTop: spacing.sm }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {data.map((d, i) => (
        <Text key={d.label} variant="caption" color={i === selected ? 'text' : 'textSubtle'} align="center" numberOfLines={1} style={{ flex: 1 }}>
          {d.label}
        </Text>
      ))}
    </View>
  );
}

type FrameProps = { height: number; ready: boolean; onLayout: (e: LayoutChangeEvent) => void; overlay?: ReactNode; children: ReactNode };

export function ChartFrame({ height, ready, onLayout, overlay, children }: FrameProps) {
  return (
    <View testID="chart-frame" onLayout={onLayout} style={{ paddingTop: TOOLTIP_ROOM }}>
      <View style={{ height }}>{ready ? children : null}</View>
      {ready ? overlay : null}
    </View>
  );
}
