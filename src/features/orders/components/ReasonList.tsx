import { View } from 'react-native';

import { ListGroup, Radio, Text, useTheme } from '@/design-system';

export type Reason<T extends string> = { value: T; label: string; description?: string; disabled?: boolean };

export type ReasonListProps<T extends string> = { title?: string; footer?: string; reasons: readonly Reason<T>[]; value: T | null; onChange: (value: T) => void; error?: string };

export function ReasonList<T extends string>({ title, footer, reasons, value, onChange, error }: ReasonListProps<T>) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }} accessibilityRole="radiogroup" accessibilityLabel={title}>
      <ListGroup title={title} footer={footer}>
        {reasons.map((r) => (
          <View key={r.value} style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.xs }}>
            <Radio selected={value === r.value} onPress={() => onChange(r.value)} label={r.label} description={r.description} disabled={r.disabled} />
          </View>
        ))}
      </ListGroup>
      {error ? (
        <Text variant="footnote" color="danger" accessibilityLiveRegion="polite" style={{ paddingHorizontal: spacing.xs }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
