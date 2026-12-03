import { useState } from 'react';
import { Text as RNText, TextInput, type TextStyle } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedReaction } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useCountUp } from '@/motion';

import { isWeb } from '../platform';
import { useTheme } from '../theme';
import type { TypographyVariant } from '../tokens';
import { useTextStyle, type TextColor } from './Text';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

export type NumberFormatOptions = { decimals?: number; prefix?: string; suffix?: string; separator?: string };

export function formatNumberWorklet(value: number, options?: NumberFormatOptions) {
  'worklet';
  const decimals = options?.decimals ?? 0;
  const prefix = options?.prefix ?? '';
  const suffix = options?.suffix ?? '';
  const separator = options?.separator ?? ',';
  const negative = value < 0;
  const fixed = Math.abs(value).toFixed(decimals);
  const [int, frac] = fixed.split('.');
  let grouped = '';
  for (let i = 0; i < int.length; i++) {
    if (i > 0 && (int.length - i) % 3 === 0) grouped += separator;
    grouped += int[i];
  }
  return `${negative ? '-' : ''}${prefix}${grouped}${frac ? `.${frac}` : ''}${suffix}`;
}

export type AnimatedNumberProps = NumberFormatOptions & {
  value: number;
  from?: number;
  duration?: number;
  variant?: TypographyVariant;
  color?: TextColor;
  style?: TextStyle;
  accessibilityLabel?: string;
};

// react-native-web ignores animated `text` props, so the web count-up renders from state (one update per frame).
function StateNumber({ value, from = 0, duration = 900, variant = 'numeric', color = 'text', style, accessibilityLabel, ...format }: AnimatedNumberProps) {
  const { colors, maxFontScale } = useTheme();
  const base = useTextStyle(variant);
  const n = useCountUp(value, { duration, from });
  const [text, setText] = useState(() => formatNumberWorklet(from, format));
  useAnimatedReaction(
    () => formatNumberWorklet(n.value, format),
    (next, prev) => {
      if (next !== prev) scheduleOnRN(setText, next);
    },
  );
  return (
    <RNText accessibilityLabel={accessibilityLabel ?? formatNumberWorklet(value, format)} maxFontSizeMultiplier={maxFontScale} style={[base, { color: colors[color], fontVariant: ['tabular-nums'] }, style]}>
      {text}
    </RNText>
  );
}

function NativeNumber({ value, from = 0, duration = 900, variant = 'numeric', color = 'text', style, accessibilityLabel, ...format }: AnimatedNumberProps) {
  const { colors, maxFontScale } = useTheme();
  const base = useTextStyle(variant);
  const n = useCountUp(value, { duration, from });
  const finalText = formatNumberWorklet(value, format);
  const animatedProps = useAnimatedProps(() => {
    const text = formatNumberWorklet(n.value, format);
    return { text, defaultValue: text } as object;
  });
  return (
    <AnimatedTextInput
      editable={false}
      pointerEvents="none"
      underlineColorAndroid="transparent"
      defaultValue={finalText}
      accessibilityLabel={accessibilityLabel ?? finalText}
      maxFontSizeMultiplier={maxFontScale}
      animatedProps={animatedProps}
      style={[base, { color: colors[color], padding: 0, margin: 0, fontVariant: ['tabular-nums'] }, style]}
    />
  );
}

// Count-up number: UI-thread text on iOS and Android, state-driven on the web.
export function AnimatedNumber(props: AnimatedNumberProps) {
  return isWeb ? <StateNumber {...props} /> : <NativeNumber {...props} />;
}
