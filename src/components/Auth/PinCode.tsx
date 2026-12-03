import type { LucideIcon } from 'lucide-react-native';
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { announce, getA11y } from '@/accessibility';
import { feedback } from '@/audio';
import { Icon, KeypadNumber, PressableScale, useTheme, type KeypadKey } from '@/design-system';
import { useShake, useSpringValue, useTimingValue } from '@/motion';

export type PinStatus = 'idle' | 'error' | 'success';

function PinDot({ on, status }: { on: boolean; status: PinStatus }) {
  const { colors } = useTheme();
  const fill = useSpringValue(on ? 1 : 0, 'bouncy');
  const tone = useTimingValue(status === 'error' ? 1 : status === 'success' ? 2 : 0, 'fast');
  const style = useAnimatedStyle(() => {
    const active = interpolateColor(tone.value, [0, 1, 2], [colors.primaryStrong, colors.danger, colors.success]);
    return {
      borderColor: interpolateColor(fill.value, [0, 1], [tone.value > 0.5 ? active : colors.textMuted, active]),
      backgroundColor: interpolateColor(Math.min(1, fill.value), [0, 1], [colors.surface, active]),
      transform: [{ scale: 0.86 + fill.value * 0.14 }],
    };
  });
  return <Animated.View style={[{ width: 18, height: 18, borderRadius: 9, borderWidth: 2 }, style]} />;
}

export const pinProgress = (filled: number, length: number) => `${filled} of ${length} digits entered`;

export type PinDotsProps = { length: number; filled: number; status?: PinStatus };

export function PinDots({ length, filled, status = 'idle' }: PinDotsProps) {
  const { spacing } = useTheme();
  const { animatedStyle, shake } = useShake(12);
  useEffect(() => {
    if (status === 'error') {
      shake();
      feedback.error();
    }
    if (status === 'success') feedback.success();
  }, [status, shake]);
  return (
    <Animated.View
      accessible
      accessibilityRole="text"
      accessibilityLabel={pinProgress(filled, length)}
      style={[{ flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, paddingVertical: spacing.md }, animatedStyle]}
    >
      {Array.from({ length }, (_, i) => (
        <PinDot key={i} on={i < filled} status={status} />
      ))}
    </Animated.View>
  );
}

export const applyPinKey = (current: string, key: KeypadKey, length: number) => {
  if (key === 'back') return current.slice(0, -1);
  if (key === '.' || current.length >= length) return current;
  return current + key;
};

export type PinPadProps = {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  length?: number;
  status?: PinStatus;
  disabled?: boolean;
  biometric?: { icon: LucideIcon; label: string; onPress: () => void };
  header?: ReactNode;
};

export function PinPad({ value, onChange, onComplete, length = 4, status = 'idle', disabled, biometric, header }: PinPadProps) {
  const { spacing, radius, layout } = useTheme();
  // Taps can land before the parent re-renders, so build on the latest value rather than the render's.
  const latest = useRef(value);
  useLayoutEffect(() => {
    latest.current = value;
  }, [value]);
  const onKey = (key: KeypadKey) => {
    const next = applyPinKey(latest.current, key, length);
    if (next === latest.current) return;
    latest.current = next;
    onChange(next);
    // Focus stays on the key, so the dot count is spoken; the digits themselves never are.
    if (next.length < length && getA11y().screenReader) announce(pinProgress(next.length, length), { priority: 'low', dedupe: false });
    if (next.length === length) onComplete?.(next);
  };
  return (
    <View style={{ flex: header ? 1 : undefined, gap: spacing.xxl }}>
      <View style={{ flex: header ? 1 : undefined, justifyContent: 'center', gap: spacing.xl }}>
        {header}
        <PinDots length={length} filled={value.length} status={status} />
      </View>
      <KeypadNumber
        onKey={onKey}
        disabled={disabled}
        leftSlot={
          biometric ? (
            <PressableScale
              onPress={biometric.onPress}
              haptic="light"
              accessibilityLabel={biometric.label}
              contentStyle={{ width: layout.minTouch + 16, height: layout.minTouch + 16, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon icon={biometric.icon} size="xl" color="primary" />
            </PressableScale>
          ) : null
        }
      />
    </View>
  );
}
