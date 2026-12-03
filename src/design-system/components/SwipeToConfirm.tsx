import { ChevronsRight, Check } from 'lucide-react-native';
import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { feedback } from '@/audio';
import { springs, timing } from '@/motion';

import { useIsRTL } from '../direction';
import { useTheme } from '../theme';
import { disabledColors } from './Button';
import { Icon } from './Icon';
import { Text } from './Text';

export type SwipeToConfirmProps = {
  label: string;
  confirmedLabel?: string;
  onConfirm: () => void;
  disabled?: boolean;
  tone?: 'primary' | 'success' | 'danger';
  testID?: string;
};

const H = 60;
const PAD = 5;
const THUMB = H - PAD * 2;

// A fling only counts once the thumb is past halfway, so a short flick can't confirm.
export function shouldConfirmSwipe(x: number, max: number, velocityX: number) {
  'worklet';
  return max > 0 && (x > max * 0.82 || (x > max * 0.5 && velocityX > 900));
}

export function SwipeToConfirm({ label, confirmedLabel = 'Confirmed', onConfirm, disabled, tone = 'primary', testID }: SwipeToConfirmProps) {
  const { colors, radius, isDark } = useTheme();
  const [width, setWidth] = useState(0);
  const [done, setDone] = useState(false);
  const x = useSharedValue(0);
  const dir = useIsRTL() ? -1 : 1;
  const max = Math.max(0, width - THUMB - PAD * 2);
  const accent = disabled ? disabledColors(colors, isDark).bg : tone === 'success' ? colors.successFill : tone === 'danger' ? colors.dangerFill : colors.primaryFill;
  const onAccent = disabled ? colors.textSubtle : tone === 'success' ? colors.onSuccess : tone === 'danger' ? colors.onDanger : colors.onPrimary;

  const complete = () => {
    setDone(true);
    feedback.swipeComplete();
    onConfirm();
  };

  const pan = usePanGesture({
    enabled: !disabled && !done && max > 0,
    activeOffsetX: [-6, 6],
    testID: testID ? `${testID}-pan` : undefined,
    onUpdate: (e) => {
      x.value = Math.min(max, Math.max(0, e.translationX * dir));
    },
    onDeactivate: (e) => {
      if (shouldConfirmSwipe(x.value, max, e.velocityX * dir)) {
        x.value = withTiming(max, timing('fast'));
        scheduleOnRN(complete);
      } else {
        x.value = withSpring(0, springs.snappy);
      }
    },
  });

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * dir }] }));
  const fill = useAnimatedStyle(() => ({ width: x.value + THUMB + PAD }));
  const labelStyle = useAnimatedStyle(() => ({ opacity: max > 0 ? interpolate(x.value, [0, max * 0.6], [1, 0]) : 1 }));

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      accessibilityLabel={done ? confirmedLabel : label}
      accessibilityHint="Swipe right to confirm. With a screen reader, double tap"
      accessibilityActions={[{ name: 'activate', label }]}
      onAccessibilityAction={() => !done && !disabled && complete()}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={{ height: H, borderRadius: radius.pill, backgroundColor: colors.sunken, justifyContent: 'center', overflow: 'hidden' }}
    >
      <Animated.View style={[{ position: 'absolute', start: 0, top: 0, bottom: 0, borderRadius: radius.pill, backgroundColor: accent, opacity: 0.16 }, fill]} />
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }, labelStyle]} pointerEvents="none">
        <Text variant="bodyStrong" color={disabled ? 'textSubtle' : 'textMuted'}>
          {done ? confirmedLabel : label}
        </Text>
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View
          style={[{ marginStart: PAD, width: THUMB, height: THUMB, borderRadius: THUMB / 2, backgroundColor: accent, alignItems: 'center', justifyContent: 'center' }, thumb]}
        >
          <Icon icon={done ? Check : ChevronsRight} size="lg" tint={onAccent} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
