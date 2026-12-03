import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Text, useTheme } from '@/design-system';
import { useEntering, useExiting, useLoop } from '@/motion';

function Dot({ t, index }: { t: SharedValue<number>; index: number }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const phase = (t.value - index * 0.16 + 1) % 1;
    const lift = interpolate(phase, [0, 0.25, 0.5, 1], [0, 1, 0, 0]);
    return { opacity: 0.4 + lift * 0.6, transform: [{ translateY: -lift * 4 }] };
  });
  return <Animated.View style={[{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.textMuted }, style]} />;
}

export function TypingIndicator({ name }: { name: string }) {
  const { colors, spacing, radius } = useTheme();
  const entering = useEntering();
  const exiting = useExiting();
  const t = useLoop({ duration: 1200 });
  return (
    <Animated.View
      entering={entering(0, 'fadeUp')}
      exiting={exiting}
      style={{ alignItems: 'flex-start', marginTop: spacing.md, gap: spacing.xs }}
      accessibilityLiveRegion="polite"
      accessibilityLabel={`${name} is typing`}
    >
      <View
        style={{
          flexDirection: 'row',
          gap: 5,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md + 2,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.line,
          borderRadius: radius.lg,
          borderBottomLeftRadius: radius.xs,
        }}
      >
        {[0, 1, 2].map((i) => (
          <Dot key={i} t={t} index={i} />
        ))}
      </View>
      <Text variant="caption" color="textSubtle" style={{ paddingHorizontal: spacing.xs }}>
        {name} is typing
      </Text>
    </Animated.View>
  );
}
