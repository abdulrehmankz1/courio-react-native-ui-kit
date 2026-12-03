import { MessageCircle, Phone, Star } from 'lucide-react-native';
import { View } from 'react-native';

import { Avatar, Icon, IconButton, IconLabel, PressableScale, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import type { Courier } from '@/services';

export type CourierCardProps = {
  courier: Courier;
  caption?: string;
  onPress?: () => void;
  onCall?: () => void;
  onChat?: () => void;
};

export function CourierCard({ courier, caption, onPress, onCall, onChat }: CourierCardProps) {
  const { spacing, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <PressableScale radius={radius.lg}
        onPress={onPress}
        disabled={!onPress}
        scaleTo={0.98}
        accessibilityRole="button"
        accessibilityLabel={`${courier.name}, rated ${courier.rating.toFixed(1)}, ${courier.vehicleName}`}
        accessibilityHint={onPress ? 'Opens the courier profile' : undefined}
        style={{ flex: 1 }}
        contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
      >
        <Avatar name={courier.name} uri={courier.avatarUrl} size="lg" status="online" />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="headline" numberOfLines={2}>
            {courier.name}
          </Text>
          <IconLabel leading={<Icon icon={Star} size={13} color="warning" fill="warning" />} label={`${courier.rating.toFixed(2)} · ${courier.plate}`} variant="footnote" weight="semibold" color="textMuted" tabular numberOfLines={1} />
          <Text variant="footnote" color="textSubtle" numberOfLines={1}>
            {caption ?? courier.vehicleName}
          </Text>
        </View>
      </PressableScale>
      {onChat ? <IconButton icon={MessageCircle} label={`Message ${courier.name}`} variant="tonal" onPress={onChat} /> : null}
      {onCall ? <IconButton icon={Phone} label={`Call ${courier.name}`} variant="filled" onPress={onCall} /> : null}
    </View>
  );
}

const ICON_BUTTON = 44;

// Loading twin: lg avatar, three text lines and the optional chat and call buttons.
export function CourierCardSkeleton({ actions = 0 }: { actions?: number }) {
  const { spacing, layout } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Skeleton circle={layout.avatarSize.lg} />
        <View style={{ flex: 1, gap: 2 }}>
          <SkeletonLine variant="headline" width="60%" />
          <SkeletonLine variant="footnote" width="50%" />
          <SkeletonLine variant="footnote" width="40%" />
        </View>
      </View>
      {Array.from({ length: actions }, (_, i) => (
        <Skeleton key={i} circle={ICON_BUTTON} />
      ))}
    </View>
  );
}
