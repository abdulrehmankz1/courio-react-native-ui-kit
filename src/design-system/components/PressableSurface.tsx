import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, type GestureResponderEvent, type LayoutChangeEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { durations, haptic, pressScale, usePressScale } from '@/motion';

import { installFocusVisible, isKeyboardModality } from '../focus-visible';
import { isAndroid, isWeb } from '../platform';
import { useTheme } from '../theme';
import { layout } from '../tokens';
import { borderWidthOf, hasRadius, hitSlopFor, maxSlop, radiusStyle, resolvePressShape, type PressRadius } from './press-shape';

type HapticKind = Parameters<typeof haptic>[0];

export type PressableSurfaceProps = Omit<PressableProps, 'style' | 'children'> & {
  children?: ReactNode;
  // Outer wrapper: layout (flex, margins, position) and the press scale.
  style?: StyleProp<ViewStyle>;
  // The pressable surface itself: size, padding, background, border, radius.
  contentStyle?: StyleProp<ViewStyle>;
  // Shape of the feedback when the visual radius lives on a child; defaults to the radius in contentStyle/style.
  radius?: PressRadius;
  scaleTo?: number;
  haptic?: HapticKind | false;
  // Feedback colour (overlay on iOS/web, ripple on Android); false disables overlay and ripple.
  ripple?: boolean | string;
  // Ignores repeated presses within this many ms (double-submit protection).
  pressGuardMs?: number;
  // iOS/web pressed colour when it should differ from the ripple, e.g. the solid primaryPressed token on filled buttons.
  overlayColor?: string;
  // Draws the focus ring inside the edge, for rows clipped by a rounded group.
  focusInset?: boolean;
};

const OVERLAY_HOVER = 0.55;
// Default double-tap window for actions that submit or navigate.
export const PRESS_GUARD_MS = 600;

export function PressableSurface({
  children,
  style,
  contentStyle,
  radius,
  scaleTo = pressScale.default,
  haptic: hapticKind = 'light',
  ripple = true,
  pressGuardMs = 0,
  overlayColor,
  focusInset,
  onPress,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  onFocus,
  onBlur,
  disabled,
  hitSlop,
  testID,
  onLayout,
  accessibilityState,
  ...rest
}: PressableSurfaceProps) {
  const { colors, largerTargets, layout: touch } = useTheme();
  const [measured, setMeasured] = useState<{ width: number; height: number } | null>(null);
  const press = usePressScale(isAndroid ? Math.max(scaleTo, pressScale.subtle) : scaleTo);
  const feedback = typeof ripple === 'string' ? ripple : colors.ripple;
  const shape = resolvePressShape(radius, contentStyle, style);
  const rounded = hasRadius(shape);
  const overlay = useSharedValue(0);
  const lastPress = useRef(0);
  const [focusRing, setFocusRing] = useState(false);

  useEffect(installFocusVisible, []);
  const overlayStyle = useAnimatedStyle(() => ({ opacity: overlay.value }));
  const fade = useCallback((to: number, ms: number) => overlay.set(withTiming(to, { duration: ms })), [overlay]);

  const flat = StyleSheet.flatten(contentStyle) ?? {};
  const baseSlop = hitSlop ?? (typeof flat.width === 'number' && typeof flat.height === 'number' ? hitSlopFor(flat.width, flat.height, layout.minTouch) : layout.hitSlop);
  // Larger targets: whatever its drawn size, the touch area reaches the theme's minimum (56pt).
  const slop = largerTargets ? maxSlop(baseSlop, measured ? hitSlopFor(measured.width, measured.height, touch.minTouch) : touch.hitSlop) : baseSlop;
  const handleLayout = (e: LayoutChangeEvent) => {
    if (largerTargets) setMeasured({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height });
    onLayout?.(e);
  };
  const showOverlay = !!ripple && !isAndroid && !disabled;
  // A surface that paints its own background gets the overlay beneath its content, so labels stay crisp.
  const behind = !!flat.backgroundColor && flat.backgroundColor !== 'transparent';

  const renderOverlay = (placeBehind: boolean) =>
    showOverlay && behind === placeBehind ? (
      <Animated.View
        testID={testID ? `${testID}.overlay` : 'press-overlay'}
        pointerEvents="none"
        aria-hidden
        style={[StyleSheet.absoluteFill, radiusStyle(shape, borderWidthOf(contentStyle)), { backgroundColor: overlayColor ?? feedback }, overlayStyle]}
      />
    ) : null;

  const handlePress = (e: GestureResponderEvent) => {
    const now = Date.now();
    if (pressGuardMs && now - lastPress.current < pressGuardMs) return;
    lastPress.current = now;
    if (hapticKind && (!isAndroid || (hapticKind !== 'light' && hapticKind !== 'selection'))) haptic(hapticKind);
    onPress?.(e);
  };

  return (
    <Animated.View style={[press.animatedStyle, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ ...accessibilityState, disabled: !!disabled || !!accessibilityState?.disabled }}
        disabled={disabled}
        hitSlop={slop}
        testID={testID}
        onLayout={handleLayout}
        android_ripple={isAndroid && ripple && !disabled ? { color: feedback, borderless: false, foreground: true } : undefined}
        onPressIn={(e) => {
          press.onPressIn();
          fade(1, durations.instant);
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          press.onPressOut();
          fade(0, durations.fast);
          onPressOut?.(e);
        }}
        onHoverIn={(e) => {
          if (!disabled) fade(OVERLAY_HOVER, durations.fast);
          onHoverIn?.(e);
        }}
        onHoverOut={(e) => {
          fade(0, durations.fast);
          onHoverOut?.(e);
        }}
        onFocus={(e) => {
          if (isWeb) setFocusRing(isKeyboardModality());
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocusRing(false);
          onBlur?.(e);
        }}
        onPress={handlePress}
        style={[
          contentStyle,
          radiusStyle(shape),
          isAndroid && ripple && rounded ? { overflow: 'hidden' } : null,
          isWeb ? { cursor: disabled ? 'auto' : 'pointer', outlineWidth: 0, userSelect: 'none' } : null,
          focusRing ? { outlineWidth: layout.focusRingWidth + 0.5, outlineStyle: 'solid', outlineColor: colors.primaryStrong, outlineOffset: focusInset ? -(layout.focusRingWidth + 0.5) : 2 } : null,
        ]}
        {...rest}
      >
        {renderOverlay(true)}
        {children}
        {renderOverlay(false)}
      </Pressable>
    </Animated.View>
  );
}

