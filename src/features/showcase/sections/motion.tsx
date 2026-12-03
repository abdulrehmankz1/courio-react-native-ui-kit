import { useState } from 'react';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { Button, Input, Row, Tag, Text, useTheme } from '@/design-system';
import {
  StaggerItem,
  durations,
  easings,
  haptic,
  springs,
  useCountUp,
  useEntering,
  useLayoutTransition,
  usePressScale,
  usePulse,
  useReduceMotion,
  useShake,
  useSpringValue,
  useTimingValue,
  type EnterPreset,
} from '@/motion';

import { DemoRow } from '../components/DemoCard';
import type { ShowcaseSection } from '../types';

const TRACK = 200;

function Ball({ children, style }: { children?: never; style: object }) {
  const { colors } = useTheme();
  // audit-tokens-ignore: decorative motion demo ball
  return <Animated.View style={[{ width: 20, height: 20, borderRadius: 10, backgroundColor: colors.primary }, style]} />;
}

function Lane({ label, run }: { label: string; run: (x: { value: number }) => void }) {
  const { colors, spacing, radius } = useTheme();
  const x = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * TRACK }] }));
  return (
    <View style={{ gap: spacing.xs }}>
      <Text variant="footnote" color="textMuted">
        {label}
      </Text>
      <View style={{ height: 28, borderRadius: radius.pill, backgroundColor: colors.sunken, justifyContent: 'center', paddingHorizontal: 4 }}>
        <Ball style={style} />
      </View>
      <Button
        label="Play"
        size="sm"
        variant="ghost"
        fullWidth={false}
        onPress={() => {
          x.value = 0;
          run(x);
        }}
      />
    </View>
  );
}

function Durations() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      {(Object.keys(durations) as (keyof typeof durations)[]).map((k) => (
        <Lane key={k} label={`${k} ${durations[k]} ms`} run={(x) => void (x.value = withTiming(1, { duration: durations[k], easing: easings.standard }))} />
      ))}
    </View>
  );
}

function Easings() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      {(Object.keys(easings) as (keyof typeof easings)[]).map((k) => (
        <Lane key={k} label={k} run={(x) => void (x.value = withTiming(1, { duration: 700, easing: easings[k] }))} />
      ))}
    </View>
  );
}

function Springs() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      {(Object.keys(springs) as (keyof typeof springs)[]).map((k) => (
        <Lane key={k} label={k} run={(x) => void (x.value = withSpring(1, springs[k]))} />
      ))}
    </View>
  );
}

function PressScale() {
  const { colors, spacing, radius } = useTheme();
  const { animatedStyle, onPressIn, onPressOut } = usePressScale(0.92);
  return (
    <Animated.View style={[animatedStyle, { alignSelf: 'flex-start' }]} onTouchStart={onPressIn} onTouchEnd={onPressOut} onTouchCancel={onPressOut}>
      <View style={{ padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.primarySoft }}>
        <Text variant="callout" weight="bold" color="primary">
          Hold me (usePressScale)
        </Text>
      </View>
    </Animated.View>
  );
}

function Shake() {
  const { spacing } = useTheme();
  const { animatedStyle, shake } = useShake();
  return (
    <View style={{ gap: spacing.md }}>
      <Animated.View style={animatedStyle}>
        <Input label="Promo code" defaultValue="WRONG10" error="That code has expired" />
      </Animated.View>
      <Button label="Trigger shake" size="sm" fullWidth={false} variant="outline" onPress={shake} />
    </View>
  );
}

function CountUp() {
  const [key, setKey] = useState(0);
  return <CountUpInner key={key} onReplay={() => setKey((k) => k + 1)} />;
}

function CountUpInner({ onReplay }: { onReplay: () => void }) {
  const { spacing } = useTheme();
  const progress = useCountUp(100, { duration: 1200 });
  const bar = useAnimatedStyle(() => ({ width: `${progress.value}%` }));
  const { colors, radius } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ height: 10, borderRadius: radius.pill, backgroundColor: colors.sunken, overflow: 'hidden' }}>
        <Animated.View style={[{ height: 10, backgroundColor: colors.primaryStrong }, bar]} />
      </View>
      <Button label="Replay useCountUp" size="sm" fullWidth={false} variant="outline" onPress={onReplay} />
    </View>
  );
}

function Values() {
  const { colors, spacing, radius } = useTheme();
  const [on, setOn] = useState(false);
  const spring = useSpringValue(on ? 1 : 0, 'bouncy');
  const timed = useTimingValue(on ? 1 : 0, 'slow');
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: spring.value * TRACK }] }));
  const b = useAnimatedStyle(() => ({ opacity: interpolate(timed.value, [0, 1], [0.25, 1]), transform: [{ translateX: timed.value * TRACK }] }));
  return (
    <View style={{ gap: spacing.md }}>
      {[a, b].map((s, i) => (
        <View key={i} style={{ height: 28, borderRadius: radius.pill, backgroundColor: colors.sunken, justifyContent: 'center', paddingHorizontal: 4 }}>
          <Ball style={s} />
        </View>
      ))}
      <Button label="Toggle useSpringValue and useTimingValue" size="sm" fullWidth={false} variant="outline" onPress={() => setOn((v) => !v)} />
    </View>
  );
}

function Pulse() {
  const { colors } = useTheme();
  const t = usePulse(true);
  const ring = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 1], [0.5, 0]), transform: [{ scale: interpolate(t.value, [0, 1], [1, 2.6]) }] }));
  return (
    <Row gap="lg">
      <View style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[{ position: 'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: colors.success }, ring]} />
        <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: colors.success }} />
      </View>
      <Text variant="callout" color="textMuted" style={{ flex: 1 }}>
        usePulse and useLoop run only for status cues, and stop under reduced motion.
      </Text>
    </Row>
  );
}

const presets: EnterPreset[] = ['fadeUp', 'fadeDown', 'fade', 'zoom'];

function Entering() {
  const { colors, spacing, radius } = useTheme();
  const enter = useEntering();
  const [run, setRun] = useState(0);
  return (
    <View style={{ gap: spacing.md }}>
      <View key={run} style={{ flexDirection: 'row', gap: spacing.sm }}>
        {presets.map((p, i) => (
          <Animated.View key={p} entering={enter(i, p, 120)} style={{ flex: 1, height: 56, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="caption" color="primary">
              {p}
            </Text>
          </Animated.View>
        ))}
      </View>
      <Button label="Replay entering presets" size="sm" fullWidth={false} variant="outline" onPress={() => setRun((r) => r + 1)} />
    </View>
  );
}

function Stagger() {
  const { colors, spacing, radius } = useTheme();
  const [run, setRun] = useState(0);
  return (
    <View style={{ gap: spacing.md }}>
      <View key={run} style={{ gap: spacing.sm }}>
        {[0, 1, 2, 3].map((i) => (
          <StaggerItem key={i} index={i}>
            <View style={{ height: 40, borderRadius: radius.md, backgroundColor: colors.sunken, justifyContent: 'center', paddingHorizontal: spacing.md }}>
              <Text variant="callout">Item {i + 1}</Text>
            </View>
          </StaggerItem>
        ))}
      </View>
      <Button label="Replay StaggerItem" size="sm" fullWidth={false} variant="outline" onPress={() => setRun((r) => r + 1)} />
    </View>
  );
}

function Layout() {
  const { colors, spacing, radius } = useTheme();
  const layout = useLayoutTransition();
  const [items, setItems] = useState([1, 2, 3]);
  return (
    <View style={{ gap: spacing.md }}>
      {items.map((n) => (
        <Animated.View key={n} layout={layout} style={{ height: 40, borderRadius: radius.md, backgroundColor: colors.primarySoft, justifyContent: 'center', paddingHorizontal: spacing.md }}>
          <Text variant="callout" color="primary">
            Parcel {n}
          </Text>
        </Animated.View>
      ))}
      <DemoRow>
        <Button label="Add" size="sm" fullWidth={false} variant="outline" onPress={() => setItems((l) => [...l, (l.at(-1) ?? 0) + 1])} />
        <Button label="Remove first" size="sm" fullWidth={false} variant="outline" onPress={() => setItems((l) => l.slice(1))} />
      </DemoRow>
    </View>
  );
}

const kinds = ['selection', 'light', 'medium', 'heavy', 'success', 'warning', 'error'] as const;

function Haptics() {
  const reduce = useReduceMotion();
  return (
    <View style={{ gap: 8 }}>
      <DemoRow>
        {kinds.map((k) => (
          <Button key={k} label={k} size="sm" fullWidth={false} variant="secondary" onPress={() => haptic(k)} />
        ))}
      </DemoRow>
      <Tag label={reduce ? 'Reduced motion is on' : 'Full motion'} tone={reduce ? 'warning' : 'success'} />
    </View>
  );
}

export const motion: ShowcaseSection = {
  id: 'motion',
  title: 'Motion',
  subtitle: 'Tokens, hooks and entering presets from @/motion.',
  entries: [
    { id: 'durations', title: 'durations', Demo: Durations },
    { id: 'easings', title: 'easings', Demo: Easings },
    { id: 'springs', title: 'springs', note: 'Anything the user drives uses a spring.', Demo: Springs },
    { id: 'press', title: 'usePressScale', Demo: PressScale },
    { id: 'shake', title: 'useShake', Demo: Shake },
    { id: 'count', title: 'useCountUp', Demo: CountUp },
    { id: 'values', title: 'useSpringValue and useTimingValue', Demo: Values },
    { id: 'pulse', title: 'usePulse and useLoop', Demo: Pulse },
    { id: 'entering', title: 'useEntering presets', Demo: Entering },
    { id: 'stagger', title: 'StaggerItem', note: 'Capped at 10 items x 55 ms.', Demo: Stagger },
    { id: 'layout', title: 'useLayoutTransition', Demo: Layout },
    { id: 'haptics', title: 'haptic and reduce motion', Demo: Haptics },
  ],
};
