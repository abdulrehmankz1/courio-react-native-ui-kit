import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon, PressableScale, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';

export type ActionStripItem = { id: string; label: string; icon: LucideIcon; onPress: () => void };

export function ActionStrip({ actions }: { actions: readonly ActionStripItem[] }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      {actions.map((a, i) => (
        <StaggerItem key={a.id} index={i} style={{ flex: 1 }}>
          <PressableScale
            onPress={a.onPress}
            haptic="selection"
            accessibilityLabel={a.label}
            contentStyle={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg, borderRadius: radius.lg, backgroundColor: i === 0 ? colors.primaryFill : colors.surface, borderWidth: i === 0 ? 0 : 1, borderColor: colors.line, minHeight: 80 }}
          >
            <Icon icon={a.icon} size="lg" color={i === 0 ? 'onPrimary' : 'primaryText'} />
            <Text variant="callout" weight="bold" color={i === 0 ? 'onPrimary' : 'text'}>
              {a.label}
            </Text>
          </PressableScale>
        </StaggerItem>
      ))}
    </View>
  );
}
