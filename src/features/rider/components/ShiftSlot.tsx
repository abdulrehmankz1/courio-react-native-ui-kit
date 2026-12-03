import { Check, Clock, Lock } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { Icon, IconLabel, PressableScale, Skeleton, SkeletonLine, Tag, TagSkeleton, Text, useTheme } from '@/design-system';
import { useTimingValue } from '@/motion';
import { formatMoney, type Shift } from '@/services';

import { formatSlot, shiftHours } from '../logic';
import type { ShiftState } from '../hooks/use-shift-planner';

const CHECK = 28;

export type ShiftSlotProps = { shift: Shift; state: ShiftState; onPress: () => void };

export function ShiftSlot({ shift, state, onPress }: ShiftSlotProps) {
  const { colors, spacing, radius } = useTheme();
  const picked = state === 'selected' || state === 'booked';
  const t = useTimingValue(picked ? 1 : 0, 'fast');
  const card = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.primarySoft]),
    borderColor: interpolateColor(t.value, [0, 1], [colors.line, colors.primaryStrong]),
  }));
  const muted = state === 'completed' || state === 'full' || state === 'closed';
  const inert = state === 'completed' || state === 'closed';
  const hours = shiftHours(shift);
  return (
    <PressableScale radius={radius.lg}
      onPress={onPress}
      disabled={inert}
      haptic={false}
      accessibilityRole={state === 'booked' ? 'button' : 'checkbox'}
      accessibilityState={state === 'booked' ? { disabled: false } : { checked: picked, disabled: inert }}
      accessibilityLabel={`${formatSlot(shift)}, ${shift.zone}, ${hours} hours, ${state === 'closed' ? 'already started' : state}`}
      accessibilityHint={state === 'booked' ? 'Opens options for this shift' : undefined}
    >
      <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, opacity: muted ? 0.6 : 1 }, card]}>
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Text variant="headline" tabular>
            {formatSlot(shift)}
          </Text>
          <IconLabel icon={Clock} label={`${shift.zone} · ${hours} h`} variant="subhead" color="textMuted" numberOfLines={1} />
          <View style={{ flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' }}>
            {state === 'booked' ? <Tag label="Booked" tone="primary" /> : null}
            {shift.bonus ? <Tag label={`+${formatMoney(shift.bonus)} bonus`} tone="success" /> : null}
          </View>
        </View>
        {state === 'full' ? (
          <View style={{ alignItems: 'center', gap: spacing.xs }}>
            <Icon icon={Lock} color="textSubtle" />
            <Text variant="caption" color="textMuted">
              Full
            </Text>
          </View>
        ) : state === 'completed' ? (
          <Tag label="Completed" tone="neutral" />
        ) : state === 'closed' ? (
          <Tag label="Started" tone="neutral" />
        ) : (
          <View
            style={{
              width: CHECK,
              height: CHECK,
              borderRadius: CHECK / 2,
              borderWidth: 2,
              borderColor: picked ? colors.primaryFill : colors.control,
              backgroundColor: picked ? colors.primaryFill : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {picked ? <Icon icon={Check} size="sm" tint={colors.onPrimary} strokeWidth={3} /> : null}
          </View>
        )}
      </Animated.View>
    </PressableScale>
  );
}

export function ShiftSlotSkeleton() {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line }}>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <SkeletonLine variant="headline" width="45%" />
        <SkeletonLine variant="subhead" width="60%" />
        <TagSkeleton width={96} />
      </View>
      <Skeleton circle={CHECK} />
    </View>
  );
}
