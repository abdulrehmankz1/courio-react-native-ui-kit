import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon, PressableScale, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';

export type CallControlProps = { icon: LucideIcon; label: string; onPress: () => void; active?: boolean; tone?: 'default' | 'danger'; size?: number };

export function CallControl({ icon, label, onPress, active, tone = 'default', size = 64 }: CallControlProps) {
  const { colors, spacing, isDark } = useTheme();
  const danger = tone === 'danger';
  const bg = danger ? colors.danger : active ? colors.text : isDark ? colors.elevated : colors.surface;
  const fg = danger ? colors.onPrimary : active ? colors.textInverse : colors.text;
  return (
    <View style={{ alignItems: 'center', gap: spacing.sm, minWidth: size + spacing.lg }}>
      <PressableScale
        onPress={onPress}
        haptic={danger ? 'heavy' : 'selection'}
        scaleTo={0.9}
        accessibilityLabel={label}
        accessibilityState={active === undefined ? undefined : { selected: active }}
        contentStyle={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          borderWidth: active || danger ? 0 : 1,
          borderColor: colors.line,
        }}
      >
        <Icon icon={icon} size={size > 64 ? 30 : 24} tint={fg} />
      </PressableScale>
      <Text variant="footnote" color="textMuted" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function CallControlSkeleton({ size = 64 }: { size?: number }) {
  const { spacing } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: spacing.sm, minWidth: size + spacing.lg }}>
      <Skeleton circle={size} />
      <SkeletonLine variant="footnote" width={44} align="center" />
    </View>
  );
}
