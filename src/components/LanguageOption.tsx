import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { Icon, PressableScale, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { useSpringValue, useTimingValue } from '@/motion';
import type { Language } from '@/services';

export type LanguageOptionProps = { language: Language; selected: boolean; onPress: () => void };

function useOptionFrame() {
  const { spacing, radius, layout } = useTheme();
  return { minHeight: layout.minTouch + 20, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: radius.lg, borderWidth: layout.focusRingWidth } as const;
}

// Selection ring size, shared with the skeleton.
const RING = 26;

export function LanguageOption({ language, selected, onPress }: LanguageOptionProps) {
  const { colors, spacing, radius } = useTheme();
  const frame = useOptionFrame();
  const t = useTimingValue(selected ? 1 : 0, 'fast');
  const pop = useSpringValue(selected ? 1 : 0, 'bouncy');
  const card = useAnimatedStyle(() => ({
    borderColor: interpolateColor(t.value, [0, 1], [colors.line, colors.primaryStrong]),
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.peachSoft]),
  }));
  const ring = useAnimatedStyle(() => ({
    borderColor: interpolateColor(t.value, [0, 1], [colors.control, colors.primaryFill]),
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.primaryFill]),
    transform: [{ scale: 0.9 + pop.value * 0.1 }],
  }));
  const tick = useAnimatedStyle(() => ({ opacity: pop.value, transform: [{ scale: pop.value }, { rotate: `${(1 - pop.value) * -45}deg` }] }));
  const sameName = language.name === language.nativeName;
  return (
    <PressableScale radius={radius.lg}
      onPress={onPress}
      haptic="selection"
      scaleTo={0.98}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={sameName ? language.name : `${language.nativeName}, ${language.name}`}
    >
      <Animated.View style={[frame, card]}>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text variant="headline" style={{ textAlign: 'left', writingDirection: language.rtl ? 'rtl' : 'ltr', alignSelf: 'flex-start' }}>
            {language.nativeName}
          </Text>
          <Text variant="footnote" color="textMuted">
            {[sameName ? 'App default' : language.name, language.rtl ? 'right to left' : null].filter(Boolean).join(' · ')}
          </Text>
        </View>
        <Animated.View style={[{ width: RING, height: RING, borderRadius: RING / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center' }, ring]}>
          <Animated.View style={tick}>
            <Icon icon={Check} size={15} tint={colors.onPrimary} strokeWidth={3} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </PressableScale>
  );
}

export function LanguageOptionSkeleton() {
  const { colors, spacing } = useTheme();
  const frame = useOptionFrame();
  return (
    <View style={[frame, { borderColor: colors.line, backgroundColor: colors.surface }]}>
      <View style={{ flex: 1, gap: spacing.xxs }}>
        <SkeletonLine variant="headline" width="40%" />
        <SkeletonLine variant="footnote" width="25%" />
      </View>
      <Skeleton circle={RING} />
    </View>
  );
}
