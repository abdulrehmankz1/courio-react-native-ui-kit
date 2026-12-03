import { Copy, RotateCcw, Trash2 } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Button, Card, Screen, Text, useTheme } from '@/design-system';

import { BrandColorPicker } from './components/BrandColorPicker';
import { ContrastReadout } from './components/ContrastReadout';
import { PlaygroundOptions } from './components/PlaygroundOptions';
import { PlaygroundPreview } from './components/PlaygroundPreview';
import { usePlayground } from './use-playground';

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ gap: spacing.xxs }}>
        <Text variant="title3" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="subhead" color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

// Try a brand colour on the real kit components, check contrast, then apply it or copy the createTheme code.
export function PlaygroundScreen() {
  const { spacing, colors, radius } = useTheme();
  const p = usePlayground();

  return (
    <Screen
      header={{ title: 'Theme playground', back: true }}
      gap="xxl"
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button label={p.isApplied ? 'Applied to app' : 'Apply to app'} onPress={p.apply} disabled={p.isApplied} accessibilityHint="Uses this theme on every screen and keeps it after restart" />
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button label="Copy code" variant="secondary" leftIcon={Copy} onPress={p.copy} style={{ flex: 1 }} accessibilityHint="Copies the createTheme code for presets.ts" />
            <Button label="Reset" variant="outline" leftIcon={RotateCcw} onPress={p.reset} style={{ flex: 1 }} accessibilityHint="Returns the playground to the Courio defaults" />
          </View>
        </View>
      }
    >
      <Text variant="body" color="textMuted">
        Pick a brand colour and see it on real components. The app keeps its current theme until you apply.
      </Text>
      <Section title="Brand colour">
        <BrandColorPicker value={p.brand.primary} onChange={(primary) => p.update({ primary })} />
      </Section>
      <Section title="Options">
        <PlaygroundOptions brand={p.brand} onChange={p.update} scheme={p.scheme} onScheme={p.setScheme} highContrast={p.highContrast} onHighContrast={p.setHighContrast} />
      </Section>
      <Section title="Preview" subtitle={`${p.scheme === 'dark' ? 'Dark' : 'Light'} mode${p.highContrast ? ', high contrast' : ''}. Tap anything.`}>
        <PlaygroundPreview theme={p.theme} />
      </Section>
      <Section title="Accessibility" subtitle="WCAG 2.2 contrast of the preview. AA needs 4.5:1 for text and 3:1 for borders; AAA needs 7:1.">
        <Card variant="outlined" padding="md">
          <ContrastReadout rows={p.readout} correction={p.correction} />
        </Card>
      </Section>
      <Section title="Code" subtitle="Copy code puts this on your clipboard.">
        <View style={{ padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.sunken }}>
          <Text variant="footnote" color="textMuted" ltr selectable accessibilityLabel="createTheme code">
            {p.snippet}
          </Text>
        </View>
      </Section>
      {p.hasCustom ? <Button label="Remove custom theme" variant="ghost" leftIcon={Trash2} onPress={p.remove} accessibilityHint="Deletes the applied theme and returns to Courio" /> : null}
    </Screen>
  );
}
