import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon, Text, useTheme } from '@/design-system';
import { useEntering, useExiting } from '@/motion';
import { formatDistance } from '@/services';

export type TurnBannerProps = { icon: LucideIcon; instruction: string; km: number };

export function TurnBanner({ icon, instruction, km }: TurnBannerProps) {
  const { colors, spacing, radius, shadow } = useTheme();
  const entering = useEntering();
  const exiting = useExiting();
  return (
    <View pointerEvents="none" style={{ flex: 1 }}>
      <Animated.View
        key={instruction}
        entering={entering(0, 'fadeDown')}
        exiting={exiting}
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${instruction} in ${formatDistance(km)}`}
        style={[{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.elevated, borderWidth: 1, borderColor: colors.line }, shadow('lg')]}
      >
        <View style={{ width: 56, height: 56, borderRadius: radius.md, backgroundColor: colors.primaryFill, alignItems: 'center', justifyContent: 'center' }}>
          <Icon icon={icon} size={32} tint={colors.onPrimary} strokeWidth={2.6} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="title1" tabular>
            {formatDistance(km)}
          </Text>
          <Text variant="callout" color="textMuted" numberOfLines={2}>
            {instruction}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}
