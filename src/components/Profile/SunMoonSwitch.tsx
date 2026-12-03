import { Moon, Sun } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { feedback } from '@/audio';
import { Icon, PressableScale, useIsRTL, useTheme } from '@/design-system';
import { useSpringValue } from '@/motion';

export type SunMoonSwitchProps = { dark: boolean; onChange: (dark: boolean) => void };

const W = 72;
const H = 40;
const KNOB = 32;
const PAD = 4;
const stars = [
  { left: 14, top: 10, size: 3 },
  { left: 24, top: 22, size: 2 },
  { left: 32, top: 12, size: 2.5 },
];

export function SunMoonSwitch({ dark, onChange }: SunMoonSwitchProps) {
  const { colors } = useTheme();
  const t = useSpringValue(dark ? 1 : 0, 'snappy');
  const travel = (W - KNOB - PAD * 2) * (useIsRTL() ? -1 : 1);
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, [0, 1], [colors.primarySoft, colors.island]) }));
  const knob = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.primaryFill, colors.onIsland]),
    transform: [{ translateX: t.value * travel }],
  }));
  const sun = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 0.5], [1, 0], 'clamp'), transform: [{ rotate: `${t.value * 90}deg` }, { scale: interpolate(t.value, [0, 0.5], [1, 0.4], 'clamp') }] }));
  const moon = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0.5, 1], [0, 1], 'clamp'), transform: [{ rotate: `${(t.value - 1) * 90}deg` }, { scale: interpolate(t.value, [0.5, 1], [0.4, 1], 'clamp') }] }));
  const sky = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0.4, 1], [0, 1], 'clamp') }));

  return (
    <PressableScale radius={H / 2} onPress={() => {
        feedback.toggle();
        onChange(!dark);
      }} scaleTo={0.96} haptic={false} accessibilityRole="switch" accessibilityLabel="Dark mode" accessibilityState={{ checked: dark }}>
      <Animated.View style={[{ width: W, height: H, borderRadius: H / 2, padding: PAD, justifyContent: 'center' }, track]}>
        <Animated.View style={[{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }, sky]}>
          {stars.map((s) => (
            <View key={s.left} style={{ position: 'absolute', start: s.left + 22, top: s.top, width: s.size, height: s.size, borderRadius: s.size, backgroundColor: colors.onIsland }} />
          ))}
        </Animated.View>
        <Animated.View style={[{ width: KNOB, height: KNOB, borderRadius: KNOB / 2, alignItems: 'center', justifyContent: 'center' }, knob]}>
          <Animated.View style={[{ position: 'absolute' }, sun]}>
            <Icon icon={Sun} size="md" color="onPrimary" />
          </Animated.View>
          <Animated.View style={[{ position: 'absolute' }, moon]}>
            <Icon icon={Moon} size="md" color="island" />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </PressableScale>
  );
}
