import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { Icon, PressableScale, Text, useTheme } from '@/design-system';
import { useSpringValue, useTimingValue } from '@/motion';

export type AccountTypeCardProps = { icon: LucideIcon; title: string; description: string; perks: readonly string[]; selected: boolean; onPress: () => void };

export function AccountTypeCard({ icon, title, description, perks, selected, onPress }: AccountTypeCardProps) {
  const { colors, spacing, radius, layout } = useTheme();
  const t = useTimingValue(selected ? 1 : 0, 'fast');
  const pick = useSpringValue(selected ? 1 : 0, 'snappy');
  const card = useAnimatedStyle(() => ({
    borderColor: interpolateColor(t.value, [0, 1], [colors.line, colors.primaryStrong]),
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.peachSoft]),
  }));
  const tile = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, [0, 1], [colors.sunken, colors.primaryFill]) }));
  const dot = useAnimatedStyle(() => ({ transform: [{ scale: pick.value }] }));
  return (
    <PressableScale radius={radius.lg} onPress={onPress} haptic="selection" scaleTo={0.98} accessibilityRole="radio" accessibilityState={{ selected }} accessibilityLabel={`${title}. ${description}`}>
      <Animated.View style={[{ flexDirection: 'row', gap: spacing.lg, padding: spacing.lg, borderRadius: radius.lg, borderWidth: layout.focusRingWidth + 0.5 }, card]}>
        <Animated.View style={[{ width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' }, tile]}>
          <Icon icon={icon} size="lg" tint={selected ? colors.onPrimary : colors.text} />
        </Animated.View>
        <View style={{ flex: 1, gap: spacing.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
            <Text variant="headline" style={{ flex: 1 }}>
              {title}
            </Text>
            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: selected ? colors.primaryStrong : colors.control, alignItems: 'center', justifyContent: 'center' }}>
              <Animated.View style={[{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primaryStrong }, dot]} />
            </View>
          </View>
          <Text variant="subhead" color="textMuted">
            {description}
          </Text>
          <View style={{ gap: spacing.xxs, paddingTop: spacing.xs }}>
            {perks.map((p) => (
              <Text key={p} variant="footnote" color={selected ? 'text' : 'textSubtle'}>
                {`·  ${p}`}
              </Text>
            ))}
          </View>
        </View>
      </Animated.View>
    </PressableScale>
  );
}
