import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolateColor, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { announce } from '@/accessibility';
import { Text, useTheme } from '@/design-system';
import { haptic } from '@/motion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const URGENT_SECONDS = 5;

export type CountdownRingProps = {
  seconds: number;
  running?: boolean;
  size?: number;
  strokeWidth?: number;
  unit?: string;
  onExpire?: () => void;
  children?: ReactNode;
};

export function CountdownRing({ seconds, running = true, size = 132, strokeWidth = 8, unit = 'sec', onExpire, children }: CountdownRingProps) {
  const { colors } = useTheme();
  const [left, setLeft] = useState(seconds);
  const shown = useRef(seconds);
  const warned = useRef(false);
  const p = useSharedValue(1);
  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  });
  const fire = useCallback(() => expire.current?.(), []);
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;

  useEffect(() => {
    if (!running) {
      cancelAnimation(p);
      return;
    }
    const startP = p.get();
    const started = Date.now() - (1 - startP) * seconds * 1000;
    p.set(
      withTiming(0, { duration: startP * seconds * 1000, easing: Easing.linear }, (finished) => {
        if (finished) scheduleOnRN(fire);
      }),
    );
    const tick = setInterval(() => {
      const remaining = Math.max(0, Math.ceil(seconds - (Date.now() - started) / 1000));
      if (remaining === shown.current) return;
      shown.current = remaining;
      if (remaining > 0 && remaining <= URGENT_SECONDS) {
        haptic('warning');
        if (!warned.current) {
          warned.current = true;
          announce(`${remaining} seconds left`, { priority: 'high' });
        }
      }
      setLeft(remaining);
    }, 250);
    return () => {
      clearInterval(tick);
      cancelAnimation(p);
    };
  }, [running, seconds, p, fire]);

  const props = useAnimatedProps(() => ({
    strokeDashoffset: c * (1 - p.value),
    stroke: interpolateColor(p.value, [0, 0.2, 0.45], [colors.danger, colors.warning, colors.primaryStrong]),
  }));

  return (
    <View
      accessibilityRole="timer"
      accessibilityLabel={`${left} seconds left to accept`}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.line} strokeWidth={strokeWidth} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          animatedProps={props}
        />
      </Svg>
      {children ?? (
        <View style={{ alignItems: 'center' }}>
          <Text variant="display" tabular style={{ fontSize: size * 0.32, lineHeight: size * 0.38 }}>
            {left}
          </Text>
          <Text variant="caption" color="textMuted" uppercase>
            {unit}
          </Text>
        </View>
      )}
    </View>
  );
}
