import { Package } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { Button, Icon, Text, useTheme } from '@/design-system';
import { springs, timing, useReduceMotion } from '@/motion';

export function MotionPreview() {
  const { colors, spacing, radius } = useTheme();
  const reduce = useReduceMotion();
  const x = useSharedValue(0);
  const [width, setWidth] = useState(0);
  const travel = Math.max(width - 52 - spacing.lg * 2, 0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  const play = () => {
    x.set(0);
    x.set(reduce ? withTiming(travel, timing('fast')) : withSequence(withSpring(travel, springs.bouncy), withTiming(travel, { duration: 200 })));
  };
  const reset = () => {
    x.set(reduce ? withTiming(0, timing('fast')) : withSpring(0, springs.gentle));
  };

  return (
    <View style={{ gap: spacing.md }}>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: 76, borderRadius: radius.lg, backgroundColor: colors.sunken, justifyContent: 'center', paddingHorizontal: spacing.lg }}>
        <View style={{ position: 'absolute', left: spacing.lg + 26, right: spacing.lg + 26, top: 37, borderTopWidth: 2, borderStyle: 'dotted', borderColor: colors.lineStrong }} />
        <View style={{ position: 'absolute', right: spacing.lg, width: 52, height: 44, borderRadius: radius.md, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.lineStrong }} />
        <Animated.View style={[{ width: 52, height: 44, borderRadius: radius.md, backgroundColor: colors.primaryFill, alignItems: 'center', justifyContent: 'center' }, style]}>
          <Icon icon={Package} size="lg" color="onPrimary" />
        </Animated.View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <Button label="Play preview" size="sm" onPress={play} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Reset" size="sm" variant="outline" onPress={reset} />
        </View>
      </View>
      <Text variant="footnote" color="textSubtle" align="center">
        {reduce ? 'Reduced motion is on: movement becomes quick fades.' : 'Full motion is on: springs and gentle bounces.'}
      </Text>
    </View>
  );
}
