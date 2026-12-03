import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { Icon, Text, useTheme } from '@/design-system';
import { usePulse } from '@/motion';

function Marker({ state }: { state: 'done' | 'active' | 'pending' }) {
  const { colors } = useTheme();
  const pulse = usePulse(state === 'active', 1100);
  const halo = useAnimatedStyle(() => ({ opacity: interpolate(pulse.value, [0, 1], [0.5, 0]), transform: [{ scale: 1 + pulse.value * 0.9 }] }));
  const size = 22;
  if (state === 'done')
    return (
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' }}>
        <Icon icon={Check} size={13} tint={colors.onPrimary} strokeWidth={3.2} />
      </View>
    );
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {state === 'active' ? <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primaryStrong }, halo]} /> : null}
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: state === 'active' ? colors.primaryStrong : colors.lineStrong, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
        {state === 'active' ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primaryStrong }} /> : null}
      </View>
    </View>
  );
}

export function SessionSteps({ steps, current }: { steps: readonly string[]; current: number }) {
  const { spacing, colors } = useTheme();
  return (
    <View style={{ gap: spacing.xxs }} accessibilityRole="progressbar" accessibilityLabel={`${steps[current]}, step ${current + 1} of ${steps.length}`}>
      {steps.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : 'pending';
        return (
          <View key={label}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Marker state={state} />
              <Text variant="callout" weight={state === 'active' ? 'bold' : 'medium'} color={state === 'pending' ? 'textSubtle' : 'text'}>
                {label}
              </Text>
            </View>
            {i < steps.length - 1 ? <View style={{ width: 2, height: spacing.md, marginStart: 10, marginVertical: spacing.xxs, borderRadius: 1, backgroundColor: i < current ? colors.success : colors.line }} /> : null}
          </View>
        );
      })}
    </View>
  );
}
