import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { feedback } from '@/audio';
import { useSpringValue } from '@/motion';

import { useTheme } from '../theme';
import { opacity } from '../tokens';
import { PressableSurface } from './PressableSurface';
import { Text } from './Text';

export type RadioProps = {
  selected: boolean;
  onPress: () => void;
  label?: ReactNode;
  description?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
  // Which side the circle sits on; `trailing` suits list rows with a leading icon.
  control?: 'leading' | 'trailing';
};

export function Radio({ selected, onPress, label, description, accessibilityLabel, disabled, control = 'leading' }: RadioProps) {
  const { colors, spacing, radius, layout: touch } = useTheme();
  const t = useSpringValue(selected ? 1 : 0, 'bouncy');
  const ring = useAnimatedStyle(() => ({ borderColor: interpolateColor(t.value, [0, 1], [colors.control, colors.primaryStrong]) }));
  const dot = useAnimatedStyle(() => ({ transform: [{ scale: t.value }], opacity: t.value }));
  return (
    <PressableSurface
      haptic={false}
      scaleTo={1}
      radius={radius.sm}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled: !!disabled }}
      accessibilityLabel={accessibilityLabel ?? (typeof label === 'string' ? label : undefined)}
      disabled={disabled}
      onPress={() => {
        feedback.tap();
        onPress();
      }}
      contentStyle={{ flexDirection: control === 'trailing' ? 'row-reverse' : 'row', alignItems: 'center', gap: spacing.md, minHeight: touch.minTouch, opacity: disabled ? opacity.disabled : 1 }}
    >
      <Animated.View style={[{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' }, ring]}>
        <Animated.View style={[{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primaryStrong }, dot]} />
      </Animated.View>
      {label ? (
        <View style={{ flex: 1 }}>
          {typeof label === 'string' ? <Text variant="bodyStrong">{label}</Text> : label}
          {description ? (
            <Text variant="subhead" color="textMuted">
              {description}
            </Text>
          ) : null}
        </View>
      ) : null}
    </PressableSurface>
  );
}
