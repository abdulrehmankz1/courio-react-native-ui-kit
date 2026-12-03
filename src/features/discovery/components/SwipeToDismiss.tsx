import { Trash2 } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { View, type AccessibilityActionEvent, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useA11y } from '@/accessibility';
import { Icon, IconButton, Text, useTheme } from '@/design-system';
import { haptic, springs, timing } from '@/motion';

export type SwipeToDismissProps = { children: ReactNode; onDismiss: () => void; label?: string; radius?: number };

export function SwipeToDismiss({ children, onDismiss, label = 'Dismiss', radius: corner }: SwipeToDismissProps) {
  const { colors, spacing, radius } = useTheme();
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  const armed = useSharedValue(false);
  const threshold = width * 0.35;
  const { tapAlternatives } = useA11y();

  const pan = usePanGesture({
    activeOffsetX: [-14, 14],
    failOffsetY: [-10, 10],
    onUpdate: (e) => {
      x.set(e.translationX > 0 ? e.translationX * 0.15 : e.translationX);
      const over = -x.value > threshold;
      if (over !== armed.value) {
        armed.set(over);
        scheduleOnRN(haptic, 'selection');
      }
    },
    onDeactivate: (e) => {
      if (-x.value > threshold || e.velocityX < -900) {
        x.set(
          withTiming(-width, timing('fast', 'accelerate'), (done) => {
            if (done) scheduleOnRN(onDismiss);
          }),
        );
      } else {
        x.set(withSpring(0, springs.snappy));
      }
      armed.set(false);
    },
  });

  const row = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const reveal = useAnimatedStyle(() => {
    const p = width ? Math.min(1, -x.value / Math.max(1, threshold)) : 0;
    return { opacity: interpolate(p, [0, 0.3, 1], [0, 0.6, 1]), transform: [{ scale: interpolate(p, [0, 1], [0.7, 1.05], 'clamp') }] };
  });

  const actions = [{ name: 'dismiss', label }];
  const onAction = (e: AccessibilityActionEvent) => e.nativeEvent.actionName === 'dismiss' && onDismiss();

  // Tap alternatives: a visible remove button instead of the swipe.
  if (tapAlternatives) {
    return (
      <View accessibilityActions={actions} onAccessibilityAction={onAction} style={{ flexDirection: 'row', alignItems: 'center', borderRadius: corner ?? radius.lg, overflow: 'hidden' }}>
        <View style={{ flex: 1 }}>{children}</View>
        <IconButton icon={Trash2} label={label} color="danger" onPress={onDismiss} />
      </View>
    );
  }

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      accessibilityActions={actions}
      onAccessibilityAction={onAction}
      style={{ borderRadius: corner ?? radius.lg, overflow: 'hidden' }}
    >
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: colors.dangerSoft, alignItems: 'flex-end', justifyContent: 'center', paddingRight: spacing.xl }}>
        <Animated.View style={[{ alignItems: 'center', gap: 2 }, reveal]}>
          <Icon icon={Trash2} size="md" color="danger" />
          <Text variant="caption" color="danger">
            {label}
          </Text>
        </Animated.View>
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View style={row}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}
