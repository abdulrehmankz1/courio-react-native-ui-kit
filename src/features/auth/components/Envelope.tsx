import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/design-system';
import { MailOpenBack, MailOpenFlap, MailOpenFront, MailOpenLetter, mailOpenGeometry } from '@/illustrations';
import { durations, easings, useReduceMotion } from '@/motion';

const [VW, VH] = mailOpenGeometry.viewBox;

export type EnvelopeProps = { open: boolean; width?: number; delay?: number; animateOnMount?: boolean; badge?: ReactNode; accessibilityLabel?: string };

export function Envelope({ open, width = 220, delay = 0, animateOnMount = true, badge, accessibilityLabel }: EnvelopeProps) {
  const { illustration } = useTheme();
  const reduce = useReduceMotion();
  const s = width / VW;
  const height = VH * s;
  const p = useSharedValue(open === animateOnMount ? 0 : 1);
  const pivot = (mailOpenGeometry.flapHinge.y - VH / 2) * s;
  const out = mailOpenGeometry.letterOut.y * s;

  useEffect(() => {
    p.value = reduce ? (open ? 1 : 0) : withDelay(delay, withTiming(open ? 1 : 0, { duration: durations.slower * 2, easing: easings.inOut }));
  }, [delay, open, p, reduce]);

  const flapScale = () => {
    'worklet';
    return interpolate(p.value, [0, 0.5], [-1, 1], 'clamp');
  };
  const flapOpen = useAnimatedStyle(() => ({ opacity: flapScale() >= 0 ? 1 : 0, transform: [{ translateY: pivot }, { scaleY: flapScale() }, { translateY: -pivot }] }));
  const flapClosed = useAnimatedStyle(() => ({ opacity: flapScale() < 0 ? 1 : 0, transform: [{ translateY: pivot }, { scaleY: flapScale() }, { translateY: -pivot }] }));
  const letter = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(p.value, [0.45, 1], [0, out], 'clamp') }] }));
  const lift = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(p.value, [0, 1], [0, -6 * s]) }] }));

  const size = { width, height, palette: illustration };
  return (
    <Animated.View style={[{ width, height }, lift]} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel ?? (open ? 'An open envelope with a letter' : 'A sealed envelope')}>
      <View style={StyleSheet.absoluteFill}>
        <MailOpenBack {...size} />
      </View>
      <Animated.View style={[StyleSheet.absoluteFill, flapOpen]}>
        <MailOpenFlap {...size} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, letter]}>
        <MailOpenLetter {...size} />
      </Animated.View>
      <View style={StyleSheet.absoluteFill}>
        <MailOpenFront {...size} />
      </View>
      <Animated.View style={[StyleSheet.absoluteFill, flapClosed]}>
        <MailOpenFlap {...size} />
      </Animated.View>
      {badge ? <View style={{ position: 'absolute', right: width * 0.18, top: height * 0.22 }}>{badge}</View> : null}
    </Animated.View>
  );
}
