import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconLabel, layout, toneIcons, useTheme, useToneColors, zIndex, type Tone } from '@/design-system';
import { durations, useMotionOrNone, useReduceMotion } from '@/motion';

import { dismissVisualAlert, useVisualAlerts, VISUAL_ALERT_MS, type VisualAlertTone } from '../visual-alerts';

// One slow pulse, well under the 3 flashes per second seizure threshold.
export const FLASH_MS = 700;
const EDGE = 6;

const toneOf: Record<VisualAlertTone, Tone> = { info: 'info', success: 'success', warning: 'warning', danger: 'danger' };

// Visual alerts: a screen-edge flash for every sound or haptic cue, plus a caption banner for ones with no message of their own.
export function VisualAlertHost() {
  const current = useVisualAlerts((s) => s.current);
  const { spacing, radius, colors, shadow } = useTheme();
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const motion = useMotionOrNone();
  const tone = useToneColors(toneOf[current?.tone ?? 'info']);
  const flash = useSharedValue(0);
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.value }));

  useEffect(() => {
    if (!current) return;
    flash.set(reduce ? 1 : withSequence(withTiming(1, { duration: durations.fast }), withTiming(0, { duration: FLASH_MS })));
    const settle = reduce ? setTimeout(() => flash.set(0), FLASH_MS) : undefined;
    const t = current.sticky ? undefined : setTimeout(() => dismissVisualAlert(current.id), current.mode === 'flash' ? FLASH_MS + durations.fast : VISUAL_ALERT_MS);
    return () => {
      if (settle) clearTimeout(settle);
      if (t) clearTimeout(t);
    };
  }, [current, flash, reduce]);

  if (!current) return null;
  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { zIndex: zIndex.toast, elevation: zIndex.toast }]}>
      <Animated.View testID="visual-alert-flash" pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, { borderWidth: EDGE, borderColor: tone.solid }, flashStyle]} />
      {current.mode === 'banner' ? (
        <Animated.View
          testID="visual-alert-banner"
          entering={motion(FadeIn.duration(durations.fast))}
          exiting={motion(FadeOut.duration(durations.fast))}
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: insets.top + spacing.sm,
            alignSelf: 'center',
            maxWidth: layout.maxContentWidth,
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.lg,
            borderRadius: radius.pill,
            backgroundColor: colors.elevated,
            borderWidth: layout.borderWidth * 2,
            borderColor: tone.solid,
            ...shadow('md'),
          }}
        >
          <IconLabel label={current.title} icon={toneIcons[toneOf[current.tone]]} iconTint={tone.fg} variant="callout" weight="bold" numberOfLines={2} />
        </Animated.View>
      ) : null}
    </View>
  );
}
