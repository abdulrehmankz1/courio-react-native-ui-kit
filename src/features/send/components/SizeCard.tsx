import { View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { PressableScale, Text, useTheme } from '@/design-system';
import { ParcelBox } from '@/illustrations';
import { useSpringValue } from '@/motion';

import type { SizeSpec } from '../send-logic';

export type SizeCardProps = { spec: SizeSpec; selected: boolean; onPress: () => void };

export function SizeCard({ spec, selected, onPress }: SizeCardProps) {
  const { colors, spacing, radius, illustration } = useTheme();
  const t = useSpringValue(selected ? 1 : 0, 'bouncy');
  const card = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.peachSoft]),
    borderColor: interpolateColor(t.value, [0, 1], [colors.line, colors.primaryStrong]),
  }));
  const art = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 1], [0.7, 1]),
    transform: [{ translateY: interpolate(t.value, [0, 1], [4, -4]) }, { scale: spec.scale * interpolate(t.value, [0, 1], [0.86, 1.06]) }],
  }));
  return (
    <PressableScale radius={radius.lg}
      onPress={onPress}
      haptic="selection"
      scaleTo={0.96}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${spec.label}, ${spec.dims}, up to ${spec.maxKg} kilograms`}
      style={{ flex: 1 }}
    >
      <Animated.View style={[{ borderRadius: radius.lg, borderWidth: 1.5, padding: spacing.md, gap: spacing.xs, minHeight: 168 }, card]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="headline">{spec.label}</Text>
          <Text variant="caption" color={selected ? 'primary' : 'textSubtle'} tabular>
            ≤ {spec.maxKg} kg
          </Text>
        </View>
        <Animated.View style={[{ alignItems: 'center', height: 84, justifyContent: 'center' }, art]}>
          {spec.size === 'XL' ? (
            <View style={{ width: 112, height: 84 }}>
              <View style={{ position: 'absolute', start: 0, bottom: 0 }}>
                <ParcelBox variant="large" size={78} palette={illustration} />
              </View>
              <View style={{ position: 'absolute', end: 0, top: -6 }}>
                <ParcelBox variant="medium" size={64} palette={illustration} />
              </View>
            </View>
          ) : (
            <ParcelBox variant={spec.art} size={96} palette={illustration} />
          )}
        </Animated.View>
        <Text variant="footnote" color="textMuted" numberOfLines={2}>
          {spec.dims}
        </Text>
      </Animated.View>
    </PressableScale>
  );
}
