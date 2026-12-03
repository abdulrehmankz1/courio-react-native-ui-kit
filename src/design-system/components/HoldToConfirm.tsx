import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { cancelAnimation, Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { feedback } from '@/audio';
import { haptic, springs } from '@/motion';

import { useTheme } from '../theme';
import { layout } from '../tokens';
import { disabledColors } from './Button';
import { Text } from './Text';

export type HoldToConfirmProps = {
  label: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  onConfirm: () => void;
  duration?: number;
  tone?: 'danger' | 'primary';
  disabled?: boolean;
};

export function HoldToConfirm({ label, holdingLabel = 'Keep holding…', confirmedLabel = 'Done', onConfirm, duration = 1600, tone = 'danger', disabled }: HoldToConfirmProps) {
  const { colors, radius, isDark } = useTheme();
  const p = useSharedValue(0);
  const scale = useSharedValue(1);
  const [state, setState] = useState<'idle' | 'holding' | 'done'>('idle');
  const accent = tone === 'danger' ? colors.dangerFill : colors.primaryFill;
  const idleText = tone === 'danger' ? colors.dangerText : colors.primaryText;
  const onAccent = tone === 'danger' ? colors.onDanger : colors.onPrimary;

  const finish = () => {
    setState('done');
    feedback.confirm();
    onConfirm();
  };

  const start = () => {
    if (state === 'done' || disabled) return;
    setState('holding');
    haptic('light');
    scale.value = withSpring(0.97, springs.press);
    // The hold duration is a safety timer, so reduce motion must not shorten it.
    p.value = withTiming(1, { duration: duration * (1 - p.value), easing: Easing.linear, reduceMotion: ReduceMotion.Never }, (finished) => {
      if (finished) scheduleOnRN(finish);
    });
  };

  const release = () => {
    scale.value = withSpring(1, springs.press);
    if (state === 'done') return;
    cancelAnimation(p);
    p.value = withTiming(0, { duration: 260 });
    setState('idle');
  };

  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  const press = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const text = state === 'done' ? confirmedLabel : state === 'holding' ? holdingLabel : label;
  return (
    <Animated.View style={press}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={`Press and hold for ${Math.round(duration / 1000)} seconds to confirm. With a screen reader, double tap`}
        accessibilityActions={[{ name: 'activate', label }]}
        onAccessibilityAction={() => !disabled && state !== 'done' && finish()}
        disabled={disabled}
        accessibilityState={{ disabled: !!disabled }}
        onPressIn={start}
        onPressOut={release}
        style={{
          minHeight: layout.buttonHeight.lg,
          borderRadius: radius.pill,
          borderWidth: 1.5,
          borderColor: disabled ? 'transparent' : accent,
          backgroundColor: disabled ? disabledColors(colors, isDark).bg : 'transparent',
          overflow: 'hidden',
          justifyContent: 'center',
        }}
      >
        <Animated.View style={[{ position: 'absolute', start: 0, top: 0, bottom: 0, backgroundColor: accent }, fill]} />
        <View style={{ alignItems: 'center' }}>
          <Text variant="button" style={{ color: disabled ? colors.textSubtle : state === 'idle' ? idleText : onAccent }}>
            {text}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}
