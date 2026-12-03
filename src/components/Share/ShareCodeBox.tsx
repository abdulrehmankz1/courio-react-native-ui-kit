import { View } from 'react-native';

import { Text, useTheme } from '@/design-system';

// The dashed code ticket used on shared promo and invite cards.
export function ShareCodeBox({ label, code }: { label: string; code: string }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primaryStrong, borderRadius: radius.lg, paddingVertical: spacing.lg, alignItems: 'center', gap: spacing.xs, backgroundColor: colors.peachSoft }}>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
      <Text variant="title1" color="primary" tabular style={{ letterSpacing: 3 }}>
        {code}
      </Text>
    </View>
  );
}
