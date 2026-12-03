import { View } from 'react-native';

import { Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';

const STEPS = [
  { title: 'Add your file', body: 'Use our CSV template, or export the same columns from your shop or ERP.' },
  { title: 'We check every row', body: 'Addresses, postcodes, weights and phone numbers are validated in seconds.' },
  { title: 'Fix, then send', body: 'Rows with errors are skipped. Everything else is assigned to couriers at once.' },
] as const;

export function HowItWorks() {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ gap: spacing.lg }}>
      <Text variant="title3">How it works</Text>
      {STEPS.map((s, i) => (
        <StaggerItem key={s.title} index={i} style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="callout" weight="bold" color="primaryText">
              {i + 1}
            </Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="bodyStrong">{s.title}</Text>
            <Text variant="subhead" color="textMuted">
              {s.body}
            </Text>
          </View>
        </StaggerItem>
      ))}
    </View>
  );
}
