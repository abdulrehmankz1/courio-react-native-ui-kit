import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { Avatar, HScroll, layout, PressableScale, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { useTimingValue } from '@/motion';

// Box shared by the chip and its skeleton.
export const CONTACT_CHIP = { minHeight: 44, avatar: 'sm' } as const;

export type ContactChipProps = { name: string; caption?: string; selected: boolean; onPress: () => void };

export function ContactChip({ name, caption, selected, onPress }: ContactChipProps) {
  const { colors, spacing, radius } = useTheme();
  const t = useTimingValue(selected ? 1 : 0, 'fast');
  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.primarySoft]),
    borderColor: interpolateColor(t.value, [0, 1], [colors.line, colors.primaryStrong]),
  }));
  return (
    <PressableScale radius={radius.pill} onPress={onPress} haptic="selection" accessibilityState={{ selected }} accessibilityLabel={caption ? `${name}, ${caption}` : name}>
      <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingStart: spacing.xs, paddingEnd: spacing.lg, minHeight: CONTACT_CHIP.minHeight, borderRadius: radius.pill, borderWidth: 1 }, style]}>
        <Avatar name={name} size={CONTACT_CHIP.avatar} />
        <Text variant="callout" weight="semibold" color={selected ? 'primary' : 'text'} numberOfLines={1}>
          {caption ?? name.split(' ')[0]}
        </Text>
      </Animated.View>
    </PressableScale>
  );
}

export function ContactChipSkeleton({ width = 72 }: { width?: number }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingStart: spacing.xs, paddingEnd: spacing.lg, minHeight: CONTACT_CHIP.minHeight, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line }}>
      <Skeleton circle={layout.avatarSize[CONTACT_CHIP.avatar]} />
      <View style={{ width }}>
        <SkeletonLine variant="callout" />
      </View>
    </View>
  );
}

// Loading strip laid out by the same HScroll as the loaded chips.
export function ContactChipRowSkeleton() {
  return (
    <HScroll scrollEnabled={false} accessibilityLabel="Loading contacts">
      {[24, 56, 48, 64].map((w, i) => (
        <ContactChipSkeleton key={i} width={w} />
      ))}
    </HScroll>
  );
}
