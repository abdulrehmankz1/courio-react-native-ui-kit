import type { LucideIcon } from 'lucide-react-native';
import { useRef } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { useFocusOnOpen } from '@/accessibility/focus';
import { haptic, springs } from '@/motion';

import { isAndroid } from '../platform';
import { useTheme } from '../theme';
import { layout } from '../tokens';
import { useToneColors } from './Badge';
import { Icon } from './Icon';
import { ModalOverlay, useOverlayTransition } from './Overlay';
import { PressableSurface } from './PressableSurface';
import { Text } from './Text';

export type DialogAction = { label: string; onPress?: () => void; tone?: 'default' | 'primary' | 'danger' | 'cancel' };

export type DialogProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  message?: string;
  icon?: LucideIcon;
  tone?: 'primary' | 'danger' | 'success' | 'warning';
  actions: readonly DialogAction[];
  dismissible?: boolean;
};

export function Dialog({ visible, onClose, title, message, icon, tone = 'primary', actions, dismissible = true }: DialogProps) {
  const { colors, spacing, radius, shadow } = useTheme();
  const toneColors = useToneColors(tone);
  const { mounted, progress } = useOverlayTransition(visible, springs.snappy);
  const titleRef = useRef<HostInstance>(null);
  useFocusOnOpen(titleRef, visible);
  const card = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: interpolate(progress.value, [0, 1], isAndroid ? [0.92, 1] : [1.1, 1]) }],
  }));
  const run = (a: DialogAction) => {
    if (a.tone === 'danger') haptic('warning');
    onClose();
    a.onPress?.();
  };
  const actionColor = (a: DialogAction) => (a.tone === 'danger' ? colors.dangerText : a.tone === 'cancel' && !isAndroid ? colors.text : colors.primaryText);
  const horizontal = !isAndroid && actions.length === 2;

  return (
    <ModalOverlay mounted={mounted} progress={progress} onRequestClose={dismissible ? onClose : undefined} backdropDismiss={dismissible}>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: spacing.xxl }]} pointerEvents="box-none">
        <Animated.View
          accessibilityViewIsModal
          accessibilityRole="alert"
          onAccessibilityEscape={dismissible ? onClose : undefined}
          style={[
            {
              width: '100%',
              maxWidth: isAndroid ? 340 : 300,
              backgroundColor: colors.elevated,
              borderRadius: isAndroid ? radius.xl : radius.lg,
              overflow: 'hidden',
              ...shadow('xl'),
            },
            card,
          ]}
        >
          <View style={{ padding: spacing.xxl, paddingBottom: isAndroid ? spacing.lg : spacing.xl, gap: spacing.sm, alignItems: isAndroid ? 'flex-start' : 'center' }}>
            {icon ? (
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: toneColors.soft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs }}>
                <Icon icon={icon} size="lg" tint={toneColors.fg} />
              </View>
            ) : null}
            <Text ref={titleRef} variant={isAndroid ? 'title2' : 'headline'} align={isAndroid ? 'left' : 'center'}>
              {title}
            </Text>
            {message ? (
              <Text variant={isAndroid ? 'body' : 'subhead'} color="textMuted" align={isAndroid ? 'left' : 'center'}>
                {message}
              </Text>
            ) : null}
          </View>
          {isAndroid ? (
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', gap: spacing.xs, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>
              {actions.map((a) => (
                <PressableSurface
                  key={a.label}
                  haptic={false}
                  scaleTo={1}
                  onPress={() => run(a)}
                  contentStyle={{ minHeight: layout.minTouch, paddingHorizontal: spacing.md, justifyContent: 'center', borderRadius: radius.pill }}
                >
                  <Text variant="buttonSmall" style={{ color: actionColor(a) }}>
                    {a.label}
                  </Text>
                </PressableSurface>
              ))}
            </View>
          ) : (
            <View style={{ flexDirection: horizontal ? 'row' : 'column', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.lineStrong }}>
              {actions.map((a, i) => (
                <PressableSurface
                  key={a.label}
                  haptic={false}
                  scaleTo={1}
                  radius={0}
                  onPress={() => run(a)}
                  style={horizontal ? { flex: 1 } : undefined}
                  contentStyle={{
                    minHeight: layout.minTouch + 2,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderLeftWidth: horizontal && i > 0 ? StyleSheet.hairlineWidth : 0,
                    borderTopWidth: !horizontal && i > 0 ? StyleSheet.hairlineWidth : 0,
                    borderColor: colors.lineStrong,
                  }}
                >
                  <Text variant="bodyStrong" weight={a.tone === 'cancel' ? 'medium' : 'bold'} style={{ color: actionColor(a) }}>
                    {a.label}
                  </Text>
                </PressableSurface>
              ))}
            </View>
          )}
        </Animated.View>
      </View>
    </ModalOverlay>
  );
}
