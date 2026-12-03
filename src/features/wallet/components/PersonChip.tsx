import { View } from 'react-native';

import { Avatar, PressableScale, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';

// Shared by PersonChip and its skeleton.
export const PERSON_CHIP = { minHeight: 44, avatar: 24 } as const;

export type PersonChipProps = { name: string; selected: boolean; onPress: () => void };

export const shortName = (name: string) => {
  const [first, ...rest] = name.split(' ');
  return rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first;
};

export function PersonChip({ name, selected, onPress }: PersonChipProps) {
  const { colors, spacing, radius } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      haptic="selection"
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={name}
      contentStyle={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        minHeight: PERSON_CHIP.minHeight,
        paddingStart: spacing.xs + 2,
        paddingEnd: spacing.md,
        borderRadius: radius.pill,
        borderWidth: 1.5,
        borderColor: selected ? colors.primaryStrong : colors.line,
        backgroundColor: selected ? colors.primarySoft : colors.surface,
      }}
    >
      <Avatar name={name} size="xs" />
      <Text variant="callout" weight="semibold" color={selected ? 'primaryText' : 'text'}>
        {shortName(name)}
      </Text>
    </PressableScale>
  );
}

export function PersonChipSkeleton({ width = 72 }: { width?: number }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: PERSON_CHIP.minHeight, paddingStart: spacing.xs + 2, paddingEnd: spacing.md, borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface }}>
      <Skeleton circle={PERSON_CHIP.avatar} />
      <View style={{ width }}>
        <SkeletonLine variant="callout" />
      </View>
    </View>
  );
}

// Wrapped row of chips, as many as the screen shows once loaded.
export function PersonChipsSkeleton({ widths = [64, 80, 56, 72, 88, 60, 76, 52] }: { widths?: readonly number[] }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }} accessibilityLabel="Loading contacts" accessibilityRole="progressbar">
      {widths.map((w, i) => (
        <PersonChipSkeleton key={i} width={w} />
      ))}
    </View>
  );
}
