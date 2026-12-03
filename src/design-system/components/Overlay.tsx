import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue, type WithSpringConfig } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { durations, easings, springs, useReduceMotion } from '@/motion';

import { useTheme } from '../theme';

export function useOverlayTransition(visible: boolean, spring: WithSpringConfig = springs.sheet) {
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(0);
  const reduce = useReduceMotion();
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (!mounted) return;
    if (visible) {
      progress.value = reduce ? withTiming(1, { duration: durations.fast }) : withSpring(1, spring);
    } else {
      progress.value = withTiming(0, { duration: durations.base, easing: easings.accelerate }, (finished) => {
        if (finished) scheduleOnRN(setMounted, false);
      });
    }
  }, [mounted, progress, reduce, spring, visible]);

  return { mounted, progress };
}

type ModalOverlayProps = {
  mounted: boolean;
  progress: SharedValue<number>;
  onRequestClose?: () => void;
  backdropDismiss?: boolean;
  children: ReactNode;
  accessibilityLabel?: string;
};

export function ModalOverlay({ mounted, progress, onRequestClose, backdropDismiss = true, children, accessibilityLabel }: ModalOverlayProps) {
  const { colors } = useTheme();
  const backdrop = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, progress.value)) }));
  return (
    <Modal visible={mounted} transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onRequestClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, backdrop]}>
          {backdropDismiss && onRequestClose ? (
            // Hidden from screen readers so focus starts inside the sheet; they dismiss with Back or the escape gesture.
            <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? 'Close'} accessibilityElementsHidden importantForAccessibility="no" onPress={onRequestClose} />
          ) : null}
        </Animated.View>
        {children}
      </GestureHandlerRootView>
    </Modal>
  );
}

export function useDisclosure(initial = false) {
  const [visible, setVisible] = useState(initial);
  return { visible, open: () => setVisible(true), close: () => setVisible(false), toggle: () => setVisible((v) => !v), setVisible };
}
