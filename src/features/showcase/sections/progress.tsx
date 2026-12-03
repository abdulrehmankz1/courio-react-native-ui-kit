import { useState } from 'react';
import { View } from 'react-native';

import { BarChart, LineChart } from '@/components';
import { AnimatedNumber, Button, ProgressBar, ProgressRing, Stepper, Text, useTheme, type Tone } from '@/design-system';
import { useMoney } from '@/store';

import { DemoRow } from '../components/DemoCard';
import type { ShowcaseSection } from '../types';

const weekly = [
  { label: 'Mon', value: 42 },
  { label: 'Tue', value: 58 },
  { label: 'Wed', value: 37 },
  { label: 'Thu', value: 71 },
  { label: 'Fri', value: 96 },
  { label: 'Sat', value: 64 },
  { label: 'Sun', value: 28 },
];

const tones: Tone[] = ['primary', 'success', 'warning', 'danger', 'info'];

function Bars() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      {tones.map((tone, i) => (
        <ProgressBar key={tone} value={0.25 + i * 0.18} tone={tone} accessibilityLabel={`${tone} progress`} />
      ))}
    </View>
  );
}

function Rings() {
  return (
    <DemoRow gap="md">
      <ProgressRing value={0.72} size={88}>
        <Text variant="title3">72%</Text>
      </ProgressRing>
      <ProgressRing value={0.4} size={64} strokeWidth={6} tone="success" />
      <ProgressRing value={0.9} size={64} strokeWidth={6} tone="warning" />
    </DemoRow>
  );
}

function Steps() {
  const { spacing } = useTheme();
  const [current, setCurrent] = useState(1);
  return (
    <View style={{ gap: spacing.md }}>
      <Stepper steps={['Pickup', 'Parcel', 'Courier', 'Pay']} current={current} showLabels />
      <Button label="Next step" size="sm" fullWidth={false} variant="outline" onPress={() => setCurrent((c) => (c + 1) % 4)} />
    </View>
  );
}

function Counter() {
  const { spacing } = useTheme();
  const [n, setN] = useState(2840);
  return (
    <View style={{ gap: spacing.md }}>
      <AnimatedNumber value={n} variant="display" />
      <Button label="Add 500 points" size="sm" fullWidth={false} variant="outline" onPress={() => setN((v) => v + 500)} />
    </View>
  );
}

function Charts() {
  const { spacing } = useTheme();
  const [selected, setSelected] = useState(4);
  const money = useMoney();
  return (
    <View style={{ gap: spacing.xl }}>
      <BarChart data={weekly} selectedIndex={selected} onSelect={setSelected} accessibilityLabel="Deliveries per day" />
      <LineChart data={weekly} accessibilityLabel="Earnings trend" formatValue={(v) => money.format(v, { decimals: false })} />
    </View>
  );
}

export const progress: ShowcaseSection = {
  id: 'progress',
  title: 'Charts and progress',
  subtitle: 'Data that moves on the UI thread.',
  entries: [
    { id: 'bar', title: 'ProgressBar', Demo: Bars },
    { id: 'ring', title: 'ProgressRing', Demo: Rings },
    { id: 'stepper', title: 'Stepper', Demo: Steps },
    { id: 'number', title: 'AnimatedNumber', Demo: Counter },
    { id: 'charts', title: 'BarChart and LineChart', note: 'Tap a bar or point for its value.', Demo: Charts },
  ],
};
