import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { Icon, Text, useTheme } from '@/design-system';
import { useSpringValue, useTimingValue } from '@/motion';

import { passwordRules } from '../schemas';

function Rule({ label, met }: { label: string; met: boolean }) {
  const { colors, spacing } = useTheme();
  const t = useTimingValue(met ? 1 : 0, 'fast');
  const pop = useSpringValue(met ? 1 : 0, 'bouncy');
  const ring = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.sunken, colors.success]),
    borderColor: interpolateColor(t.value, [0, 1], [colors.control, colors.success]),
  }));
  const tick = useAnimatedStyle(() => ({ opacity: pop.value, transform: [{ scale: pop.value }] }));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }} accessible accessibilityLabel={`${label}: ${met ? 'met' : 'not met yet'}`}>
      <Animated.View style={[{ width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' }, ring]}>
        <Animated.View style={tick}>
          <Icon icon={Check} size={12} tint={colors.onPrimary} strokeWidth={3.2} />
        </Animated.View>
      </Animated.View>
      <Text variant="subhead" color={met ? 'text' : 'textMuted'}>
        {label}
      </Text>
    </View>
  );
}

export function PasswordRules({ password }: { password: string }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      {passwordRules.map((r) => (
        <Rule key={r.id} label={r.label} met={r.test(password)} />
      ))}
    </View>
  );
}
