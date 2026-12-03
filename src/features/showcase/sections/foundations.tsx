import { router } from 'expo-router';
import { Palette } from 'lucide-react-native';
import { View } from 'react-native';

import { Button, Text, typography, useTheme, type ThemeColors, type TypographyVariant } from '@/design-system';

import { DemoRow } from '../components/DemoCard';
import type { ShowcaseSection } from '../types';

const swatches: (keyof ThemeColors)[] = ['primary', 'primaryDeep', 'primarySoft', 'peach', 'canvas', 'surface', 'sunken', 'line', 'text', 'textMuted', 'success', 'warning', 'danger', 'info'];

function Colors() {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      {swatches.map((key) => (
        <View key={key} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors[key] as string, borderWidth: 1, borderColor: colors.lineStrong }} />
          <Text variant="callout" weight="semibold" style={{ flex: 1 }}>
            {key}
          </Text>
          <Text variant="footnote" color="textMuted" tabular>
            {String(colors[key]).toUpperCase()}
          </Text>
        </View>
      ))}
    </View>
  );
}

const variants = Object.keys(typography) as TypographyVariant[];

function Type() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      {variants.map((v) => (
        <View key={v} style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.md }}>
          <Text variant={v} numberOfLines={1} style={{ flexShrink: 1 }}>
            Aa Parcel
          </Text>
          <Text variant="footnote" color="textMuted">
            {v} · {typography[v].fontSize}/{typography[v].lineHeight}
          </Text>
        </View>
      ))}
    </View>
  );
}

function Radii() {
  const { colors, radius } = useTheme();
  return (
    <DemoRow gap="md">
      {(['xs', 'sm', 'md', 'lg', 'xl', 'pill'] as const).map((r) => (
        <View key={r} style={{ width: 52, height: 40, borderRadius: radius[r], backgroundColor: colors.primarySoft, borderWidth: 1.5, borderColor: colors.primary }} />
      ))}
    </DemoRow>
  );
}

function Playground() {
  return <Button label="Open theme playground" variant="secondary" leftIcon={Palette} onPress={() => router.push('/settings/playground')} />;
}

export const foundations: ShowcaseSection = {
  id: 'foundations',
  title: 'Foundations',
  subtitle: 'Theme tokens that every component reads.',
  entries: [
    { id: 'playground', title: 'Theme playground', note: 'Try your brand colour on these components, check contrast, copy the code.', Demo: Playground },
    { id: 'colors', title: 'Color tokens', note: 'Switch preset or mode above to see them change.', Demo: Colors },
    { id: 'type', title: 'Typography', note: 'Plus Jakarta Sans, 5 weights.', Demo: Type },
    { id: 'radius', title: 'Radius scale', Demo: Radii },
  ],
};
