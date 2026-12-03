import { Star } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring } from 'react-native-reanimated';

import { Icon, PressableScale, useTheme } from '@/design-system';
import { haptic, springs, useReduceMotion } from '@/motion';

export const RATING_LABELS = ['Poor', 'Not great', 'Okay', 'Good', 'Excellent'] as const;

function StarButton({ index, value, size, label, onPress }: { index: number; value: number; size: number; label?: string; onPress: (n: number) => void }) {
  const { layout } = useTheme();
  const reduce = useReduceMotion();
  const filled = index < value;
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!filled || reduce) return;
    scale.value = withDelay(index * 45, withSequence(withSpring(1.28, springs.snappy), withSpring(1, springs.bouncy)));
  }, [filled, index, reduce, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <PressableScale
      haptic={false}
      scaleTo={0.92}
      radius={layout.minTouch / 2}
      accessibilityRole="radio"
      accessibilityLabel={`${index + 1} star${index ? 's' : ''}${label ? `, ${label}` : ''}`}
      accessibilityState={{ selected: index + 1 === value }}
      hitSlop={4}
      onPress={() => onPress(index + 1)}
      contentStyle={{ minWidth: layout.minTouch, minHeight: layout.minTouch, alignItems: 'center', justifyContent: 'center' }}
    >
      <Animated.View style={style}>
        <Icon icon={Star} size={size} color={filled ? 'warning' : 'control'} fill={filled ? 'warning' : undefined} strokeWidth={1.7} />
      </Animated.View>
    </PressableScale>
  );
}

export type StarRatingProps = { value: number; onChange: (value: number) => void; max?: number; size?: number; align?: 'start' | 'center'; accessibilityLabel?: string };

export function StarRating({ value, onChange, max = RATING_LABELS.length, size = 40, align = 'center', accessibilityLabel = 'Rating' }: StarRatingProps) {
  const { spacing } = useTheme();
  const pick = (n: number) => {
    haptic(n >= max - 1 ? 'success' : 'selection');
    onChange(n);
  };
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} style={{ flexDirection: 'row', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: spacing.xs, marginStart: align === 'start' ? -spacing.xs : 0 }}>
      {Array.from({ length: max }, (_, i) => (
        <StarButton key={i} index={i} value={value} size={size} label={max === RATING_LABELS.length ? RATING_LABELS[i] : undefined} onPress={pick} />
      ))}
    </View>
  );
}
