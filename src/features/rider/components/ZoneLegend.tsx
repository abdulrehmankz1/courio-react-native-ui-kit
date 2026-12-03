import { View } from 'react-native';

import { demandColor, demandLabel } from '@/components';
import { Text, useTheme } from '@/design-system';
import type { ZoneDemand } from '@/services';

const ORDER: readonly ZoneDemand[] = ['low', 'medium', 'high', 'surge'];

export function ZoneLegend() {
  const { colors, spacing, radius } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel="Legend: quiet, steady, busy, surge"
      style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, minHeight: 36, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}
    >
      {ORDER.map((d) => (
        <View key={d} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: demandColor(d, colors) }} />
          <Text variant="caption" color="textMuted">
            {demandLabel[d]}
          </Text>
        </View>
      ))}
    </View>
  );
}
