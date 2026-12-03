import type { ReactNode } from 'react';
import { View } from 'react-native';

import { SegmentedControl, Switch, Text, useTheme, type ColorScheme, type CustomBrand, type LabelPreference, type NeutralTone, type SegmentOption } from '@/design-system';

import { RADIUS_SCALES, type RadiusPreset } from '../model';

const LABELS: readonly SegmentOption<LabelPreference>[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];
const NEUTRALS: readonly SegmentOption<NeutralTone>[] = [
  { value: 'warm', label: 'Warm' },
  { value: 'cool', label: 'Cool' },
  { value: 'neutral', label: 'Neutral' },
];
const CORNERS: readonly SegmentOption<RadiusPreset>[] = [
  { value: 'sharp', label: 'Sharp' },
  { value: 'default', label: 'Default' },
  { value: 'round', label: 'Round' },
];
const SCHEMES: readonly SegmentOption<ColorScheme>[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const presetFor = (scale: number) => (Object.keys(RADIUS_SCALES) as RadiusPreset[]).find((k) => RADIUS_SCALES[k] === scale) ?? 'default';

function Field({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ gap: spacing.xxs }}>
        <Text variant="subhead" weight="semibold">
          {title}
        </Text>
        {note ? (
          <Text variant="footnote" color="textMuted">
            {note}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export type PlaygroundOptionsProps = {
  brand: CustomBrand;
  onChange: (patch: Partial<CustomBrand>) => void;
  scheme: ColorScheme;
  onScheme: (scheme: ColorScheme) => void;
  highContrast: boolean;
  onHighContrast: (on: boolean) => void;
};

export function PlaygroundOptions({ brand, onChange, scheme, onScheme, highContrast, onHighContrast }: PlaygroundOptionsProps) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }}>
      <Field title="Label colour" note="Text on filled buttons. Auto picks the more readable one.">
        <SegmentedControl options={LABELS} value={brand.primaryLabel} onChange={(primaryLabel) => onChange({ primaryLabel })} accessibilityLabel="Label colour" />
      </Field>
      <Field title="Neutrals" note="Tint of backgrounds, cards and grey text.">
        <SegmentedControl options={NEUTRALS} value={brand.neutral} onChange={(neutral) => onChange({ neutral })} accessibilityLabel="Neutral tone" />
      </Field>
      <Field title="Corners">
        <SegmentedControl options={CORNERS} value={presetFor(brand.radiusScale)} onChange={(c) => onChange({ radiusScale: RADIUS_SCALES[c] })} accessibilityLabel="Corner radius" />
      </Field>
      <Field title="Preview mode" note="Only changes the preview below.">
        <SegmentedControl options={SCHEMES} value={scheme} onChange={onScheme} accessibilityLabel="Preview light or dark mode" />
      </Field>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text variant="subhead" weight="semibold">
            High contrast preview
          </Text>
          <Text variant="footnote" color="textMuted">
            Text at 7:1 and stronger borders, as in Settings, Accessibility.
          </Text>
        </View>
        <Switch label="High contrast preview" value={highContrast} onValueChange={onHighContrast} />
      </View>
    </View>
  );
}
