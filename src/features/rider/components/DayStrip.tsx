import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { PressableScale, Skeleton, Text, useTheme } from '@/design-system';
import { useTimingValue } from '@/motion';

import type { ShiftDay } from '../logic';

// Shared by DayPill and DayStripSkeleton.
export const DAY_PILL = { minHeight: 68, gap: 6, days: 7 } as const;

function DayPill({ day, selected, onPress }: { day: ShiftDay; selected: boolean; onPress: () => void }) {
  const { colors, spacing, radius } = useTheme();
  const t = useTimingValue(selected ? 1 : 0, 'fast');
  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.primaryFill]),
    borderColor: interpolateColor(t.value, [0, 1], [day.isToday ? colors.primaryFill : colors.line, colors.primaryFill]),
  }));
  const color = selected ? 'onPrimary' : 'text';
  const open = day.shifts.some((s) => s.status === 'available');
  return (
    <PressableScale radius={radius.lg}
      onPress={onPress}
      haptic="selection"
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${day.weekday} ${day.dayNumber}${day.isToday ? ', today' : ''}, ${day.shifts.filter((s) => s.status === 'available').length} open shifts`}
      style={{ flex: 1 }}
    >
      <Animated.View style={[{ minHeight: DAY_PILL.minHeight, borderRadius: radius.lg, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xxs }, style]}>
        <Text variant="caption" color={selected ? 'onPrimary' : 'textMuted'} uppercase>
          {day.weekday}
        </Text>
        <Text variant="title3" color={color} tabular>
          {day.dayNumber}
        </Text>
        <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: open ? (selected ? colors.onPrimary : colors.primaryFill) : 'transparent' }} />
      </Animated.View>
    </PressableScale>
  );
}

export type DayStripProps = { days: readonly ShiftDay[]; selectedKey: string; onSelect: (key: string) => void };

export function DayStrip({ days, selectedKey, onSelect }: DayStripProps) {
  return (
    <View style={{ flexDirection: 'row', gap: DAY_PILL.gap }}>
      {days.map((d) => (
        <DayPill key={d.key} day={d} selected={d.key === selectedKey} onPress={() => onSelect(d.key)} />
      ))}
    </View>
  );
}

export function DayStripSkeleton() {
  return (
    <View style={{ flexDirection: 'row', gap: DAY_PILL.gap }}>
      {Array.from({ length: DAY_PILL.days }, (_, i) => (
        <Skeleton key={i} height={DAY_PILL.minHeight} radius="lg" style={{ flex: 1 }} />
      ))}
    </View>
  );
}
