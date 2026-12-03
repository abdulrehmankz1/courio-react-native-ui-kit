import { View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { useTheme } from '@/design-system';

function Dot({ index, position }: { index: number; position: SharedValue<number> }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const d = Math.min(1, Math.abs(position.value - index));
    return {
      width: interpolate(d, [0, 1], [28, 8]),
      backgroundColor: interpolateColor(d, [0, 1], [colors.primaryStrong, colors.control]),
    };
  });
  return <Animated.View style={[{ height: 8, borderRadius: 4 }, style]} />;
}

export type PageDotsProps = { count: number; position: SharedValue<number>; current: number };

export function PageDots({ count, position, current }: PageDotsProps) {
  const { spacing } = useTheme();
  return (
    <View accessible accessibilityRole="adjustable" accessibilityLabel={`Page ${current + 1} of ${count}`} style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
      {Array.from({ length: count }, (_, i) => (
        <Dot key={i} index={i} position={position} />
      ))}
    </View>
  );
}
