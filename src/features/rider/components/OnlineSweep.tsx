import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useTheme, withAlpha } from '@/design-system';
import { useSpringValue } from '@/motion';

export type OnlineSweepProps = { online: boolean; origin?: { x: number; y: number } };

export function OnlineSweep({ online, origin = { x: 0.8, y: 0.58 } }: OnlineSweepProps) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const t = useSpringValue(online ? 1 : 0, 'gentle');
  const reach = Math.hypot(width, height);
  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, t.value * 2), transform: [{ scale: Math.max(0.001, t.value) }] }));
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View
        style={[
          { position: 'absolute', left: width * origin.x - reach, top: height * origin.y - reach, width: reach * 2, height: reach * 2, borderRadius: reach, backgroundColor: withAlpha(colors.success, 0.13) },
          style,
        ]}
      />
    </View>
  );
}
