import { Check } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { Icon, IconSlot, Skeleton, SkeletonLine, Text, useTextMetrics, useTheme } from '@/design-system';
import { durations, StaggerItem, usePulse, useReduceMotion, useTimingValue } from '@/motion';

export type TimelineStep = { id: string; title: string; description?: string; time?: string; done: boolean };

function Node({ state }: { state: 'done' | 'active' | 'todo' }) {
  const { colors } = useTheme();
  const pulse = usePulse(state === 'active');
  const ring = useAnimatedStyle(() => ({ opacity: interpolate(pulse.value, [0, 1], [0.5, 0]), transform: [{ scale: interpolate(pulse.value, [0, 1], [1, 2.2]) }] }));
  return (
    <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
      {state === 'active' ? <Animated.View style={[{ position: 'absolute', width: 16, height: 16, borderRadius: 8, backgroundColor: colors.primaryFill }, ring]} /> : null}
      <View
        style={{
          width: state === 'done' ? 22 : 16,
          height: state === 'done' ? 22 : 16,
          borderRadius: 11,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: state === 'todo' ? colors.surface : colors.primaryFill,
          borderWidth: state === 'todo' ? 2 : 0,
          borderColor: colors.lineStrong,
        }}
      >
        {state === 'done' ? <Icon icon={Check} size={13} color="onPrimary" strokeWidth={3} /> : null}
      </View>
    </View>
  );
}

function Connector({ filled }: { filled: boolean }) {
  const { colors } = useTheme();
  const t = useTimingValue(filled ? 1 : 0, 'slower');
  const fill = useAnimatedStyle(() => ({ height: `${t.value * 100}%` }));
  return (
    <View style={{ flex: 1, width: 2, borderRadius: 1, backgroundColor: colors.line, marginVertical: 2, overflow: 'hidden' }}>
      <Animated.View style={[{ width: 2, backgroundColor: colors.primaryFill }, fill]} />
    </View>
  );
}

// Reveals completed steps one at a time so the line fills progressively after mount.
export function useProgressiveSteps(source: readonly TimelineStep[], enabled = true): readonly TimelineStep[] {
  const reduce = useReduceMotion();
  const instant = reduce || !enabled;
  const doneCount = source.filter((s) => s.done).length;
  const [revealed, setRevealed] = useState(instant ? doneCount : 0);
  const shown = instant ? doneCount : Math.min(revealed, doneCount);

  useEffect(() => {
    if (instant || shown >= doneCount) return;
    const t = setTimeout(() => setRevealed((r) => r + 1), shown === 0 ? durations.slow : durations.slower);
    return () => clearTimeout(t);
  }, [doneCount, instant, shown]);

  if (instant) return source;
  const doneIndexes = source.flatMap((s, i) => (s.done ? [i] : []));
  return source.map((s, i) => (s.done ? { ...s, done: doneIndexes.indexOf(i) < shown } : s));
}

export type TimelineProps = {
  steps: readonly TimelineStep[];
  onActiveChange?: (index: number) => void;
  // Fills completed steps one by one after mount instead of showing them all at once.
  animateOnMount?: boolean;
};

export function Timeline({ steps: source, onActiveChange, animateOnMount = false }: TimelineProps) {
  const { spacing } = useTheme();
  const steps = useProgressiveSteps(source, animateOnMount);
  const metrics = useTextMetrics('bodyStrong');
  const active = steps.findIndex((s) => !s.done);
  useEffect(() => {
    onActiveChange?.(active);
  }, [active, onActiveChange]);
  return (
    <View accessibilityRole="list">
      {steps.map((s, i) => {
        const state = s.done ? 'done' : i === active ? 'active' : 'todo';
        const last = i === steps.length - 1;
        return (
          <StaggerItem key={s.id} index={i} style={{ flexDirection: 'row', gap: spacing.md }}>
            <View style={{ alignItems: 'center' }} accessibilityElementsHidden>
              <IconSlot metrics={metrics}>
                <Node state={state} />
              </IconSlot>
              {!last ? <Connector filled={s.done && (steps[i + 1]?.done || i + 1 === active)} /> : null}
            </View>
            <View
              accessible
              accessibilityLabel={`${s.title}${s.time ? `, ${s.time}` : ''}, ${state === 'done' ? 'completed' : state === 'active' ? 'in progress' : 'upcoming'}`}
              style={{ flex: 1, paddingBottom: last ? 0 : spacing.xl, gap: 2 }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}>
                <Text variant="bodyStrong" color={state === 'todo' ? 'textMuted' : 'text'} style={{ flex: 1 }}>
                  {s.title}
                </Text>
                {s.time ? (
                  <Text variant="footnote" color="textSubtle" tabular>
                    {s.time}
                  </Text>
                ) : null}
              </View>
              {s.description ? (
                <Text variant="subhead" color="textMuted">
                  {s.description}
                </Text>
              ) : null}
            </View>
          </StaggerItem>
        );
      })}
    </View>
  );
}

// Loading twin: same node column, connector and line spacing as Timeline.
export function TimelineSkeleton({ steps = 4 }: { steps?: number }) {
  const { spacing, colors } = useTheme();
  const metrics = useTextMetrics('bodyStrong');
  return (
    <View>
      {Array.from({ length: steps }, (_, i) => {
        const last = i === steps - 1;
        return (
          <View key={i} style={{ flexDirection: 'row', gap: spacing.md }}>
            <View style={{ alignItems: 'center' }}>
              <IconSlot metrics={metrics}>
                <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
                  <Skeleton circle={16} />
                </View>
              </IconSlot>
              {!last ? <View style={{ flex: 1, width: 2, borderRadius: 1, backgroundColor: colors.line, marginVertical: 2 }} /> : null}
            </View>
            <View style={{ flex: 1, paddingBottom: last ? 0 : spacing.xl, gap: 2 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}>
                <SkeletonLine variant="bodyStrong" width="55%" />
                <View style={{ width: 48 }}>
                  <SkeletonLine variant="footnote" />
                </View>
              </View>
              <SkeletonLine variant="subhead" width="70%" />
            </View>
          </View>
        );
      })}
    </View>
  );
}
