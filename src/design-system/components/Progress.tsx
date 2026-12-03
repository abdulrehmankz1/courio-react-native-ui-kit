import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { useSpringValue, useTimingValue } from '@/motion';

import { useTheme } from '../theme';
import { useToneColors, type Tone } from './Badge';
import { Text } from './Text';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export type ProgressBarProps = { value: number; tone?: Tone; height?: number; accessibilityLabel?: string; track?: string };

// Default bar thickness, shared with its skeleton twins.
export const PROGRESS_BAR_HEIGHT = 8;

export function ProgressBar({ value, tone = 'primary', height = PROGRESS_BAR_HEIGHT, accessibilityLabel, track }: ProgressBarProps) {
  const { colors } = useTheme();
  const t = useToneColors(tone);
  const p = useSpringValue(clamp01(value), 'gentle');
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamp01(value) * 100) }}
      style={{ height, borderRadius: height / 2, backgroundColor: track ?? colors.sunken, overflow: 'hidden' }}
    >
      <Animated.View style={[{ height, borderRadius: height / 2, backgroundColor: t.solid }, fill]} />
    </View>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export type ProgressRingProps = {
  value: number;
  size?: number;
  strokeWidth?: number;
  tone?: Tone;
  children?: ReactNode;
  accessibilityLabel?: string;
  duration?: 'base' | 'slow' | 'slower';
};

export function ProgressRing({ value, size = 96, strokeWidth = 8, tone = 'primary', children, accessibilityLabel, duration = 'slower' }: ProgressRingProps) {
  const { colors } = useTheme();
  const t = useToneColors(tone);
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const p = useTimingValue(clamp01(value), duration);
  const props = useAnimatedProps(() => ({ strokeDashoffset: c * (1 - p.value) }));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamp01(value) * 100) }}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.sunken} strokeWidth={strokeWidth} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={t.solid}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          animatedProps={props}
        />
      </Svg>
      {children}
    </View>
  );
}

export type StepperProps = { steps: readonly string[]; current: number; showLabels?: boolean };

function StepSegment({ active }: { active: boolean }) {
  const { colors } = useTheme();
  const p = useTimingValue(active ? 1 : 0, 'slow');
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.sunken, overflow: 'hidden' }}>
      <Animated.View style={[{ height: 4, borderRadius: 2, backgroundColor: colors.primaryStrong }, fill]} />
    </View>
  );
}

export function Stepper({ steps, current, showLabels = false }: StepperProps) {
  const { spacing } = useTheme();
  const label = steps[current] ?? '';
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${current + 1} of ${steps.length}${label ? `, ${label}` : ''}`}
      style={{ gap: spacing.sm }}
    >
      <View style={{ flexDirection: 'row', gap: spacing.xs + 2 }}>
        {steps.map((s, i) => (
          <StepSegment key={s} active={i <= current} />
        ))}
      </View>
      {showLabels ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text variant="footnote" color="primary" weight="bold">
            Step {current + 1} of {steps.length}
          </Text>
          <Text variant="footnote" color="textMuted">
            {label}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
