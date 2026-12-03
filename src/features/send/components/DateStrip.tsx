import { ScrollView } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { PressableScale, Text, useTheme, wordFit } from '@/design-system';
import { useTimingValue } from '@/motion';
import { DAY_MS, formatDate, localDateKey, nowIso } from '@/services';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function DayPill({ iso, selected, onPress }: { iso: string; selected: boolean; onPress: () => void }) {
  const { colors, spacing, radius } = useTheme();
  const t = useTimingValue(selected ? 1 : 0, 'fast');
  const pill = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.primaryFill]),
    borderColor: interpolateColor(t.value, [0, 1], [colors.line, colors.primaryFill]),
  }));
  const key = localDateKey(iso);
  const ahead = Math.round((Date.parse(key) - Date.parse(localDateKey(nowIso()))) / DAY_MS);
  const weekday = ahead === 0 ? 'Today' : ahead === 1 ? 'Tomorrow' : DAY_NAMES[new Date(`${key}T12:00:00Z`).getUTCDay()];
  return (
    <PressableScale radius={radius.lg} onPress={onPress} haptic="selection" accessibilityRole="radio" accessibilityState={{ selected }} accessibilityLabel={formatDate(iso, { weekday: true })}>
      <Animated.View style={[{ minWidth: 72, paddingVertical: spacing.md, paddingHorizontal: spacing.sm, borderRadius: radius.lg, borderWidth: 1, alignItems: 'center', gap: 2 }, pill]}>
        <Text variant="caption" color={selected ? 'onPrimary' : 'textMuted'} {...wordFit(weekday)}>
          {weekday}
        </Text>
        <Text variant="title2" color={selected ? 'onPrimary' : 'text'} tabular>
          {Number(key.slice(8, 10))}
        </Text>
      </Animated.View>
    </PressableScale>
  );
}

export type DateStripProps = { days: readonly string[]; value: string; onChange: (iso: string) => void };

export function DateStrip({ days, value, onChange }: DateStripProps) {
  const { spacing, layout } = useTheme();
  const selectedKey = localDateKey(value);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      style={{ marginHorizontal: -layout.screenGutter }}
      contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: layout.screenGutter }}
    >
      {days.map((d) => (
        <DayPill key={d} iso={d} selected={localDateKey(d) === selectedKey} onPress={() => onChange(d)} />
      ))}
    </ScrollView>
  );
}
