import { Lock } from 'lucide-react-native';
import { View } from 'react-native';
import { useWatch, type FieldValues } from 'react-hook-form';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { Text, useTheme } from '@/design-system';
import { useTimingValue } from '@/motion';

import { TextField, type TextFieldProps } from './TextField';

export type PasswordStrength = { score: 0 | 1 | 2 | 3 | 4; label: string };

export function passwordStrength(pw: string): PasswordStrength {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 14) score++;
  const s = (pw.length === 0 ? 0 : Math.max(1, score)) as PasswordStrength['score'];
  return { score: s, label: ['Enter a password', 'Weak', 'Fair', 'Good', 'Strong'][s] };
}

function Segment({ on, score }: { on: boolean; score: number }) {
  const { colors } = useTheme();
  const t = useTimingValue(on ? 1 : 0, 'base');
  const tint = score <= 1 ? colors.dangerText : score === 2 ? colors.warningText : colors.successText;
  const style = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, [0, 1], [colors.control, tint]) }));
  return <Animated.View style={[{ flex: 1, height: 4, borderRadius: 2 }, style]} />;
}

export function StrengthMeter({ password }: { password: string }) {
  const { spacing } = useTheme();
  const { score, label } = passwordStrength(password);
  return (
    <View accessibilityLabel={`Password strength: ${label}`} style={{ gap: spacing.xs + 2 }}>
      <View style={{ flexDirection: 'row', gap: spacing.xs }}>
        {[1, 2, 3, 4].map((i) => (
          <Segment key={i} on={score >= i} score={score} />
        ))}
      </View>
      <Text variant="footnote" color={score <= 1 ? 'textMuted' : score === 2 ? 'warning' : 'success'}>
        {label}
      </Text>
    </View>
  );
}

export function PasswordField<T extends FieldValues>({ showStrength, ...props }: TextFieldProps<T> & { showStrength?: boolean }) {
  const { spacing } = useTheme();
  const value = useWatch({ control: props.control, name: props.name });
  return (
    <View style={{ gap: spacing.sm }}>
      <TextField leftIcon={Lock} autoCapitalize="none" autoCorrect={false} textContentType="password" {...props} secure />
      {showStrength ? <StrengthMeter password={typeof value === 'string' ? value : ''} /> : null}
    </View>
  );
}
