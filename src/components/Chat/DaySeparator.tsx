import { View } from 'react-native';

import { Text, useTheme } from '@/design-system';

export function DaySeparator({ label }: { label: string }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ alignItems: 'center', marginTop: spacing.lg }} accessibilityRole="header">
      <View style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.pill, backgroundColor: colors.sunken }}>
        <Text variant="caption" color="textMuted">
          {label}
        </Text>
      </View>
    </View>
  );
}
