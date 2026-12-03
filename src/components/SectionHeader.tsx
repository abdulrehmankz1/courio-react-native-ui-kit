import { View } from 'react-native';

import { PressableScale, Text, useTheme } from '@/design-system';

export type SectionHeaderProps = { title: string; subtitle?: string; actionLabel?: string; onAction?: () => void };

export function SectionHeader({ title, subtitle, actionLabel = 'See all', onAction }: SectionHeaderProps) {
  const { spacing, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: subtitle ? 'flex-end' : 'baseline', justifyContent: 'space-between', gap: spacing.md }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="title3">{title}</Text>
        {subtitle ? (
          <Text variant="subhead" color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {onAction ? (
        <PressableScale radius={radius.pill} onPress={onAction} haptic="selection" accessibilityLabel={`${actionLabel}, ${title}`} contentStyle={{ minHeight: 32, justifyContent: 'center' }}>
          <Text variant="callout" weight="bold" color="primary">
            {actionLabel}
          </Text>
        </PressableScale>
      ) : null}
    </View>
  );
}
