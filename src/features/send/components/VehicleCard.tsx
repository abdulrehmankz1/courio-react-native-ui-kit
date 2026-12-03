import { View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { AnimatedNumber, PressableScale, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { vehicleIcons } from '@/illustrations';
import { useSpringValue } from '@/motion';
import { amountProps, formatDuration, formatMoney, formatNumber, type Money, type Vehicle } from '@/services';

// Art tile shared by the card and its skeleton.
export const VEHICLE_ART = { width: 76, height: 64 } as const;

function useCardFrame() {
  const { spacing, radius } = useTheme();
  return { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, paddingEnd: spacing.lg, borderRadius: radius.lg, borderWidth: 1.5 } as const;
}

export type VehicleCardProps = { vehicle: Vehicle; price: Money; etaMin: number; selected: boolean; onPress: () => void };

export function VehicleCard({ vehicle, price, etaMin, selected, onPress }: VehicleCardProps) {
  const { colors, spacing, radius, illustration } = useTheme();
  const frame = useCardFrame();
  const Art = vehicleIcons[vehicle.type];
  const t = useSpringValue(selected ? 1 : 0, 'gentle');
  const card = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.peachSoft]),
    borderColor: interpolateColor(t.value, [0, 1], [colors.line, colors.primaryStrong]),
  }));
  const drive = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(t.value, [0, 1], [-6, 4]) }, { scale: interpolate(t.value, [0, 1], [0.92, 1.04]) }] }));
  const dot = useAnimatedStyle(() => ({ transform: [{ scale: t.value }] }));
  return (
    <PressableScale radius={radius.lg}
      onPress={onPress}
      haptic="selection"
      scaleTo={0.98}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${vehicle.name}, ${vehicle.description}, about ${formatDuration(etaMin)}, ${formatMoney(price)}`}
    >
      <Animated.View style={[frame, card]}>
        <View style={{ ...VEHICLE_ART, borderRadius: radius.md, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <Animated.View style={drive}>
            <Art size={60} palette={illustration} />
          </Animated.View>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="headline">{vehicle.name}</Text>
          <Text variant="footnote" color="textMuted" numberOfLines={1}>
            {vehicle.description}
          </Text>
          <Text variant="caption" color="textSubtle">
            Up to {formatNumber(vehicle.capacityKg)} kg · {formatDuration(etaMin)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: spacing.xs }}>
          <AnimatedNumber value={price.amount} {...amountProps(price.currency)} variant="headline" duration={700} />
          <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: selected ? colors.primaryStrong : colors.control, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={[{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primaryStrong }, dot]} />
          </View>
        </View>
      </Animated.View>
    </PressableScale>
  );
}

export function VehicleCardSkeleton() {
  const { colors, spacing, radius } = useTheme();
  const frame = useCardFrame();
  return (
    <View style={[frame, { borderColor: colors.line, backgroundColor: colors.surface }]}>
      <Skeleton width={VEHICLE_ART.width} height={VEHICLE_ART.height} radius={radius.md} />
      <View style={{ flex: 1, gap: 2 }}>
        <SkeletonLine variant="headline" width="45%" />
        <SkeletonLine variant="footnote" width="75%" />
        <SkeletonLine variant="caption" width="55%" />
      </View>
      <View style={{ alignItems: 'flex-end', gap: spacing.xs }}>
        <SkeletonLine variant="headline" width={56} />
        <Skeleton circle={20} />
      </View>
    </View>
  );
}
