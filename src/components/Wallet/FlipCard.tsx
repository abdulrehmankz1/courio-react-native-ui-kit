import { useState, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { PressableScale } from '@/design-system';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { haptic, useSpringValue } from '@/motion';

import { CARD_ASPECT } from './PaymentCard';

export type FlipCardProps = {
  front: ReactNode;
  back: ReactNode;
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  interactive?: boolean;
  frontLabel?: string;
  backLabel?: string;
};

const PERSPECTIVE = 1100;

export function FlipCard({ front, back, flipped, defaultFlipped = false, onFlippedChange, interactive = true, frontLabel = 'Card front', backLabel = 'Card back' }: FlipCardProps) {
  const [inner, setInner] = useState(defaultFlipped);
  const isFlipped = flipped ?? inner;
  const t = useSpringValue(isFlipped ? 1 : 0, 'gentle');
  const frontStyle = useAnimatedStyle(() => ({
    opacity: t.value < 0.5 ? 1 : 0,
    transform: [{ perspective: PERSPECTIVE }, { rotateY: `${interpolate(t.value, [0, 1], [0, 180])}deg` }],
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: t.value >= 0.5 ? 1 : 0,
    transform: [{ perspective: PERSPECTIVE }, { rotateY: `${interpolate(t.value, [0, 1], [180, 360])}deg` }],
  }));
  const toggle = () => {
    haptic('light');
    setInner(!isFlipped);
    onFlippedChange?.(!isFlipped);
  };
  return (
    <PressableScale
      haptic={false}
      scaleTo={0.98}
      ripple={false}
      disabled={!interactive}
      onPress={toggle}
      accessibilityRole="button"
      accessibilityLabel={isFlipped ? backLabel : frontLabel}
      accessibilityHint="Double tap to flip the card"
      contentStyle={{ aspectRatio: CARD_ASPECT }}
    >
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backfaceVisibility: 'hidden' }, frontStyle]}>
        {front}
      </Animated.View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backfaceVisibility: 'hidden' }, backStyle]}>
        {back}
      </Animated.View>
    </PressableScale>
  );
}
