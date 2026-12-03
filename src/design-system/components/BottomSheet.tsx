import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View, type HostInstance, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useFocusOnOpen } from '@/accessibility/focus';
import { durations, easings, haptic, springs, useReduceMotion } from '@/motion';

import { isAndroid } from '../platform';
import { useKeyboardHeight } from '../safe-area';
import { useTheme } from '../theme';
import { ModalOverlay } from './Overlay';
import { Text } from './Text';

export type SnapPoint = number | `${number}%`;

export type BottomSheetProps = {
  children: ReactNode;
  snapPoints?: readonly SnapPoint[];
  initialSnap?: number;
  visible?: boolean;
  onClose?: () => void;
  modal?: boolean;
  dismissible?: boolean;
  title?: string;
  header?: ReactNode;
  footer?: ReactNode;
  onSnap?: (index: number) => void;
  contentStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  // Receives the sheet's visible height in px every frame, to drive UI-thread effects such as map padding.
  position?: SharedValue<number>;
};

const resolve = (p: SnapPoint, h: number) => (typeof p === 'number' ? p : (parseFloat(p) / 100) * h);

export function BottomSheet({
  children,
  snapPoints = ['50%'],
  initialSnap = 0,
  visible = true,
  onClose,
  modal = true,
  dismissible = true,
  title,
  header,
  footer,
  onSnap,
  contentStyle,
  accessibilityLabel,
  position,
}: BottomSheetProps) {
  const { colors, radius, spacing, shadow } = useTheme();
  const { height: screenH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  // Modal sheets ride above the keyboard and shrink to fit, so focused fields and the footer stay visible.
  const keyboardHeight = useKeyboardHeight();
  // Android reports the keyboard without the navigation bar under it.
  const keyboard = modal && keyboardHeight ? keyboardHeight + (isAndroid ? insets.bottom : 0) : 0;
  const heights = snapPoints.map((p) => Math.min(resolve(p, screenH), screenH - insets.top - insets.bottom - spacing.sm)).sort((a, b) => a - b);
  const maxH = heights[heights.length - 1] ?? 0;
  const offsets = heights.map((h) => maxH - h);
  const closedY = maxH + insets.bottom + 24;
  const spring = isAndroid ? { ...springs.sheet, overshootClamping: true } : springs.sheet;
  const snapKey = offsets.join(',');
  // Without onClose nothing can hide the sheet, so a drag must never slide it away and leave the backdrop behind.
  const canDismiss = modal && dismissible && !!onClose;

  const y = useSharedValue(closedY);
  const start = useSharedValue(0);
  const [isMounted, setIsMounted] = useState(visible || !modal);
  if (visible && !isMounted) setIsMounted(true);
  const titleRef = useRef<HostInstance>(null);
  // Screen readers land on the title when a modal sheet opens; the focus event is a no-op without one, so it never depends on the (late) screen-reader flag.
  useFocusOnOpen(titleRef, modal && visible, { always: true });

  useEffect(() => {
    if (!isMounted) return;
    const target = offsets[Math.min(initialSnap, offsets.length - 1)] ?? 0;
    if (visible) {
      y.value = reduce ? withTiming(target, { duration: durations.fast }) : withSpring(target, spring);
    } else {
      y.value = withTiming(closedY, { duration: durations.base, easing: easings.accelerate }, (finished) => {
        if (finished) scheduleOnRN(setIsMounted, false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animates only on open/close or new snap points, not on every offset recompute
  }, [visible, isMounted, snapKey]);

  const settle = (index: number) => {
    haptic('selection');
    onSnap?.(index);
  };
  const close = () => onClose?.();

  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    onBegin: () => {
      start.set(y.get());
    },
    onUpdate: (e) => {
      const next = start.get() + e.translationY;
      y.set(next < 0 ? next * 0.25 : next);
    },
    onDeactivate: (e) => {
      const projected = y.get() + e.velocityY * 0.18;
      const lowest = offsets[0] ?? 0;
      if (canDismiss && projected > lowest + 80) {
        y.set(withTiming(closedY, { duration: durations.base, easing: easings.accelerate }));
        scheduleOnRN(close);
        return;
      }
      let best = 0;
      for (let i = 1; i < offsets.length; i++) {
        if (Math.abs(offsets[i] - projected) < Math.abs(offsets[best] - projected)) best = i;
      }
      y.set(withSpring(offsets[best], { ...spring, velocity: e.velocityY }));
      scheduleOnRN(settle, best);
    },
  });

  const progress = useDerivedValue(() => interpolate(y.value, [offsets[0] ?? 0, closedY], [1, 0], 'clamp'));
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  useAnimatedReaction(
    () => Math.max(0, maxH - y.value),
    (visibleH) => position?.set(visibleH),
  );

  const sheet = (
    <Animated.View
      accessibilityViewIsModal={modal}
      accessibilityLabel={accessibilityLabel ?? title}
      onAccessibilityEscape={canDismiss ? close : undefined}
      style={[
        {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: keyboard,
          height: keyboard ? Math.min(maxH, screenH - keyboard - insets.top - spacing.sm) : maxH + insets.bottom,
          paddingBottom: keyboard ? spacing.sm : insets.bottom,
          backgroundColor: isAndroid ? colors.elevated : colors.surface,
          borderTopLeftRadius: isAndroid ? radius.xl : radius.xl + 4,
          borderTopRightRadius: isAndroid ? radius.xl : radius.xl + 4,
          ...shadow('xl'),
        },
        sheetStyle,
      ]}
    >
      <GestureDetector gesture={pan}>
        <View style={{ paddingTop: spacing.sm, paddingBottom: title || header ? spacing.sm : spacing.xs }}>
          <View
            style={{
              alignSelf: 'center',
              width: isAndroid ? 32 : 36,
              height: isAndroid ? 4 : 5,
              borderRadius: 3,
              backgroundColor: colors.lineStrong,
              marginBottom: spacing.sm,
            }}
          />
          {header ??
            (title ? (
              <Text ref={titleRef} variant="title3" accessibilityRole="header" style={{ paddingHorizontal: spacing.xl }}>
                {title}
              </Text>
            ) : null)}
        </View>
      </GestureDetector>
      <View style={[{ flex: 1, paddingHorizontal: spacing.xl }, contentStyle]}>{children}</View>
      {footer ? <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.md }}>{footer}</View> : null}
    </Animated.View>
  );

  if (!modal) {
    return (
      <View style={[StyleSheet.absoluteFill]} pointerEvents="box-none">
        {sheet}
        {/* Keeps a peeking sheet's content out of the home indicator / Android nav bar strip. */}
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: insets.bottom, backgroundColor: isAndroid ? colors.elevated : colors.surface }} />
      </View>
    );
  }
  return (
    <ModalOverlay mounted={isMounted} progress={progress} onRequestClose={canDismiss ? close : undefined} backdropDismiss={canDismiss}>
      {sheet}
    </ModalOverlay>
  );
}
