import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { feedback } from '@/audio';
import { useTimingValue } from '@/motion';

import { useTheme } from '../theme';
import { opacity } from '../tokens';
import { PressableSurface } from './PressableSurface';
import { Text } from './Text';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const TICK_LENGTH = 16;

export type CheckboxProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: ReactNode;
  accessibilityLabel?: string;
  disabled?: boolean;
  error?: boolean;
};

export function Checkbox({ checked, onChange, label, accessibilityLabel, disabled, error }: CheckboxProps) {
  const { colors, spacing, radius, layout: touch } = useTheme();
  const t = useTimingValue(checked ? 1 : 0, 'slow');
  const box = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.primaryFill]),
    borderColor: interpolateColor(t.value, [0, 1], [error ? colors.danger : colors.control, colors.primaryFill]),
  }));
  const tick = useAnimatedProps(() => ({ strokeDashoffset: TICK_LENGTH * (1 - t.value) }));
  return (
    <PressableSurface
      haptic={false}
      scaleTo={1}
      radius={radius.sm}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: !!disabled }}
      accessibilityLabel={accessibilityLabel ?? (typeof label === 'string' ? label : undefined)}
      disabled={disabled}
      onPress={() => {
        feedback.tap();
        onChange(!checked);
      }}
      contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touch.minTouch, opacity: disabled ? opacity.disabled : 1 }}
    >
      <Animated.View style={[{ width: 24, height: 24, borderRadius: radius.xs, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' }, box]}>
        <Svg width={16} height={16} viewBox="0 0 16 16">
          <AnimatedPath
            d="M3.5 8.5 L6.5 11.5 L12.5 4.5"
            stroke={colors.onPrimary}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={TICK_LENGTH}
            animatedProps={tick}
          />
        </Svg>
      </Animated.View>
      {label ? (
        <View style={{ flexShrink: 1 }}>{typeof label === 'string' ? <Text variant="callout">{label}</Text> : label}</View>
      ) : null}
    </PressableSurface>
  );
}
