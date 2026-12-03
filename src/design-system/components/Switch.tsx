import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { feedback } from '@/audio';
import { useSpringValue } from '@/motion';

import { useIsRTL } from '../direction';
import { useTheme } from '../theme';
import { layout, opacity } from '../tokens';
import { PressableSurface } from './PressableSurface';

export type SwitchProps = {
  value: boolean;
  onValueChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
};

const W = 50;
const H = 30;
const KNOB = 24;
const PAD = (H - KNOB) / 2;

export function Switch({ value, onValueChange, label, disabled }: SwitchProps) {
  const { colors, shadow } = useTheme();
  const t = useSpringValue(value ? 1 : 0, 'snappy');
  // Transforms are physical, so the knob travels left when the layout is mirrored.
  const travel = (W - KNOB - PAD * 2) * (useIsRTL() ? -1 : 1);
  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.control, colors.primaryFill]),
  }));
  const knob = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.thumb, colors.onPrimary]),
    transform: [{ translateX: t.value * travel }, { scale: 1 - Math.sin(t.value * Math.PI) * 0.06 }],
  }));
  return (
    <PressableSurface
      haptic={false}
      scaleTo={1}
      ripple={false}
      radius={H / 2}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      disabled={disabled}
      hitSlop={(layout.minTouch - H) / 2}
      onPress={() => {
        feedback.toggle();
        onValueChange(!value);
      }}
      contentStyle={{ opacity: disabled ? opacity.disabled : 1 }}
    >
      <Animated.View style={[{ width: W, height: H, borderRadius: H / 2, padding: PAD }, track]}>
        <Animated.View style={[{ width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: colors.thumb, ...shadow('sm') }, knob]} />
      </Animated.View>
    </PressableSurface>
  );
}
