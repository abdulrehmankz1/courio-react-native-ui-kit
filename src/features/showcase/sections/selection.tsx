import { Bell, Package, Star } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { SettingsGroup, SettingsRow } from '@/components';
import { Badge, Checkbox, Chip, Radio, SegmentedControl, Switch, Tag, useTheme, type Tone } from '@/design-system';

import { DemoRow } from '../components/DemoCard';
import type { ShowcaseSection } from '../types';

function Switches() {
  const { spacing } = useTheme();
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Switch value={a} onValueChange={setA} label="Live updates" />
        <Switch value={b} onValueChange={setB} label="Share location" />
        <Switch value onValueChange={() => undefined} label="Disabled" disabled />
      </View>
    </View>
  );
}

function Checks() {
  const { spacing } = useTheme();
  const [terms, setTerms] = useState(false);
  const [news, setNews] = useState(true);
  return (
    <View style={{ gap: spacing.md }}>
      <Checkbox checked={terms} onChange={setTerms} label="I accept the terms" />
      <Checkbox checked={news} onChange={setNews} label="Send me product news" />
      <Checkbox checked={false} onChange={() => undefined} label="Needs attention" error />
    </View>
  );
}

function Radios() {
  const { spacing } = useTheme();
  const [v, setV] = useState('express');
  const options = [
    { id: 'express', label: 'Express', description: 'Under 2 hours' },
    { id: 'standard', label: 'Standard', description: 'Same day' },
    { id: 'economy', label: 'Economy', description: 'Next day' },
  ];
  return (
    <View style={{ gap: spacing.md }}>
      {options.map((o) => (
        <Radio key={o.id} selected={v === o.id} onPress={() => setV(o.id)} label={o.label} description={o.description} />
      ))}
    </View>
  );
}

function Segments() {
  const [v, setV] = useState<'active' | 'completed' | 'cancelled'>('active');
  return (
    <SegmentedControl
      options={[
        { value: 'active', label: 'Active', count: 2 },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
      ]}
      value={v}
      onChange={setV}
    />
  );
}

function Chips() {
  const [sel, setSel] = useState<string[]>(['Fragile']);
  const toggle = (c: string) => setSel((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]));
  return (
    <DemoRow>
      {['Fragile', 'Documents', 'Food', 'Heavy'].map((c) => (
        <Chip key={c} label={c} selected={sel.includes(c)} onPress={() => toggle(c)} icon={c === 'Fragile' ? Package : undefined} />
      ))}
      <Chip label="Small" size="sm" />
    </DemoRow>
  );
}

const tones: Tone[] = ['primary', 'success', 'warning', 'danger', 'info', 'neutral'];

function Tags() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      {(['soft', 'solid', 'outline'] as const).map((variant) => (
        <DemoRow key={variant}>
          {tones.map((t) => (
            <Tag key={t} label={t} tone={t} variant={variant} />
          ))}
        </DemoRow>
      ))}
      <DemoRow gap="md">
        <Tag label="Top rated" tone="warning" icon={Star} />
        <Badge count={4} />
        <Badge count={128} tone="primary" />
        <Badge dot tone="success" />
      </DemoRow>
    </View>
  );
}

function SettingsRows() {
  const [on, setOn] = useState(true);
  return (
    <SettingsGroup title="Notifications" footer="SettingsGroup and SettingsRow compose any settings page.">
      <SettingsRow type="toggle" icon={Bell} title="Delivery updates" value={on} onValueChange={setOn} />
      <SettingsRow type="value" title="Region" value="United States" />
      <SettingsRow type="link" title="Open privacy settings" onPress={() => undefined} />
    </SettingsGroup>
  );
}

export const selection: ShowcaseSection = {
  id: 'selection',
  title: 'Selection',
  subtitle: 'Toggles, choices and status labels.',
  entries: [
    { id: 'switch', title: 'Switch', Demo: Switches },
    { id: 'checkbox', title: 'Checkbox', note: 'The tick draws itself.', Demo: Checks },
    { id: 'radio', title: 'Radio', Demo: Radios },
    { id: 'segmented', title: 'SegmentedControl', note: 'Sliding indicator with optional counts.', Demo: Segments },
    { id: 'chip', title: 'Chip', Demo: Chips },
    { id: 'tag', title: 'Tag and Badge', note: 'Tone is a status system, not decoration.', Demo: Tags },
    { id: 'settings', title: 'SettingsGroup and SettingsRow', Demo: SettingsRows },
  ],
};
