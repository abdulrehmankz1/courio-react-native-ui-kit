import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Divider, Icon, Skeleton, SkeletonLine, Text, useTextMetrics, useTheme } from '@/design-system';

export type StatStripItem = { icon: LucideIcon; label: string; value: string };

export function StatStrip({ items }: { items: readonly StatStripItem[] }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, paddingVertical: spacing.md }}>
      {items.map((item, i) => (
        <View key={item.label} style={{ flex: 1, flexDirection: 'row' }} accessible accessibilityLabel={`${item.label}: ${item.value}`}>
          {i > 0 ? <Divider vertical spacing="none" /> : null}
          <View style={{ flex: 1, alignItems: 'center', gap: spacing.xs }}>
            <Icon icon={item.icon} size="sm" color="textMuted" />
            <Text variant="title3" tabular numberOfLines={1} adjustsFontSizeToFit>
              {item.value}
            </Text>
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              {item.label}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function StatStripSkeleton({ count = 3 }: { count?: number }) {
  const { colors, spacing, radius } = useTheme();
  const icon = useTextMetrics('subhead').iconSize;
  return (
    <View style={{ flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, paddingVertical: spacing.md }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ flex: 1, flexDirection: 'row' }}>
          {i > 0 ? <Divider vertical spacing="none" /> : null}
          <View style={{ flex: 1, alignItems: 'center', gap: spacing.xs }}>
            <Skeleton width={icon} height={icon} radius="xs" />
            <SkeletonLine variant="title3" width="50%" align="center" />
            <SkeletonLine variant="caption" width="60%" align="center" />
          </View>
        </View>
      ))}
    </View>
  );
}
