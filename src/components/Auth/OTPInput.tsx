import * as Clipboard from 'expo-clipboard';
import { Fragment, useEffect, useImperativeHandle, useRef, useState, type ComponentRef, type Ref } from 'react';
import { TextInput, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, ZoomIn } from 'react-native-reanimated';

import { announce } from '@/accessibility';
import { feedback } from '@/audio';
import { Text, useTheme, webInputReset } from '@/design-system';
import { haptic, springs, useLoop, useMotionOrNone, useReduceMotionMode, useShake, useTimingValue } from '@/motion';

export type OTPInputHandle = { focus: () => void; blur: () => void; clear: () => void; shake: () => void };

export type OTPInputProps = {
  value: string;
  onChange: (code: string) => void;
  onComplete?: (code: string) => void;
  length?: number;
  error?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  ref?: Ref<OTPInputHandle>;
};

export function nextOtp(prev: string, text: string, length: number) {
  const digits = text.replace(/\D/g, '');
  if (digits.length <= length) return digits;
  // A pasted message like "Code 123456, valid 10 min" keeps the run that matches the length.
  const run = text.split(/\D+/).find((part) => part.length === length);
  if (run && digits.length - prev.length >= length) return run;
  return digits.length - prev.length >= length ? digits.slice(-length) : prev;
}

function Caret({ visible }: { visible: boolean }) {
  const { colors } = useTheme();
  const blink = useLoop({ duration: 520, reverse: true, enabled: visible });
  const style = useAnimatedStyle(() => ({ opacity: visible ? 1 - blink.value * 0.85 : 0 }));
  return <Animated.View style={[{ position: 'absolute', width: 2, height: 24, borderRadius: 1, backgroundColor: colors.primaryStrong }, style]} />;
}

function OtpBox({ char, active, error }: { char?: string; active: boolean; error?: boolean }) {
  const { colors, radius, layout } = useTheme();
  const mode = useReduceMotionMode();
  const motion = useMotionOrNone();
  const a = useTimingValue(active ? 1 : 0, 'fast');
  const e = useTimingValue(error ? 1 : 0, 'fast');
  const f = useTimingValue(char ? 1 : 0, 'fast');
  const box = useAnimatedStyle(() => {
    const idle = interpolateColor(f.value, [0, 1], [colors.control, colors.textMuted]);
    const ring = interpolateColor(a.value, [0, 1], [idle, colors.primaryStrong]);
    return {
      borderColor: interpolateColor(e.value, [0, 1], [ring, colors.danger]),
      backgroundColor: interpolateColor(e.value, [0, 1], [interpolateColor(a.value, [0, 1], [colors.sunken, colors.surface]), colors.dangerSoft]),
      transform: [{ scale: 1 + a.value * 0.04 }],
    };
  });
  return (
    <Animated.View
      style={[
        { flex: 1, aspectRatio: 0.84, borderRadius: radius.md, borderWidth: layout.focusRingWidth + 0.5, alignItems: 'center', justifyContent: 'center' },
        box,
      ]}
    >
      {char ? (
        <Animated.View key={char} entering={motion(ZoomIn.springify().damping(springs.bouncy.damping).stiffness(springs.bouncy.stiffness).reduceMotion(mode))}>
          <Text variant="title1" tabular color={error ? 'danger' : 'text'}>
            {char}
          </Text>
        </Animated.View>
      ) : (
        <Caret visible={active} />
      )}
    </Animated.View>
  );
}

export function OTPInput({ value, onChange, onComplete, length = 6, error, disabled, autoFocus = true, accessibilityLabel = 'Verification code', testID, ref }: OTPInputProps) {
  const { spacing, colors } = useTheme();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const { animatedStyle, shake } = useShake(10);

  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus(), blur: () => input.current?.blur(), clear: () => onChange(''), shake }), [onChange, shake]);

  useEffect(() => {
    if (!error) return;
    shake();
    feedback.error();
  }, [error, shake]);

  const handleText = (text: string) => {
    const next = nextOtp(value, text, length);
    if (next === value) return;
    if (next.length > value.length) haptic('selection');
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  // Screen-reader users get a "Paste code" action instead of the long-press menu.
  const pasteCode = async () => {
    const text = await Clipboard.getStringAsync().catch(() => '');
    const next = nextOtp('', text, length);
    if (next.length === length) handleText(next);
    else announce(`No ${length}-digit code to paste`);
  };

  const activeIndex = Math.min(value.length, length - 1);
  const split = length % 2 === 0 && length >= 6 ? length / 2 : length;
  const groups = split === length ? [[0, length]] : [[0, split], [split, length]];
  return (
    <Animated.View style={animatedStyle}>
      <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'center', width: '100%', maxWidth: length * 60, gap: spacing.sm }}>
        {groups.map(([from, to], g) => (
          <Fragment key={from}>
            {g > 0 ? <View style={{ width: spacing.sm, height: 2, borderRadius: 1, backgroundColor: colors.lineStrong }} /> : null}
            <View style={{ flex: 1, flexDirection: 'row', gap: spacing.sm }}>
              {Array.from({ length: to - from }, (_, k) => from + k).map((i) => (
                <OtpBox key={i} char={value[i]} active={focused && !disabled && i === activeIndex} error={error} />
              ))}
            </View>
          </Fragment>
        ))}
      </View>
      <TextInput
        ref={input}
        testID={testID}
        value={value}
        onChangeText={handleText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        caretHidden
        selectionColor="transparent"
        accessibilityLabel={`${accessibilityLabel}, ${value.length} of ${length} digits entered`}
        accessibilityHint={`Type or paste the ${length}-digit code`}
        accessibilityActions={disabled ? undefined : [{ name: 'paste', label: 'Paste code' }]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'paste') void pasteCode();
        }}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.02, color: 'transparent', ...webInputReset }}
      />
    </Animated.View>
  );
}
