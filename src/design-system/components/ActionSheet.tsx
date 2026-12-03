import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptic } from '@/motion';

import { isAndroid } from '../platform';
import { useTheme } from '../theme';
import { layout } from '../tokens';
import { IconLabel } from './IconLabel';
import { ModalOverlay, useOverlayTransition } from './Overlay';
import { PressableSurface } from './PressableSurface';
import { Text } from './Text';

export type ActionSheetOption = { label: string; icon?: LucideIcon; onPress?: () => void; destructive?: boolean; disabled?: boolean };

export type ActionSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  options: readonly ActionSheetOption[];
  cancelLabel?: string;
};

export function ActionSheet({ visible, onClose, title, message, options, cancelLabel = 'Cancel' }: ActionSheetProps) {
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const { mounted, progress } = useOverlayTransition(visible);
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(progress.value, [0, 1], [420, 0]) }] }));
  const pick = (o: ActionSheetOption) => {
    haptic(o.destructive ? 'warning' : 'selection');
    onClose();
    o.onPress?.();
  };

  const header =
    title || message ? (
      <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.md, gap: 2, alignItems: isAndroid ? 'flex-start' : 'center' }}>
        {title ? (
          <Text variant={isAndroid ? 'title3' : 'footnote'} weight={isAndroid ? 'bold' : 'semibold'} color={isAndroid ? 'text' : 'textMuted'}>
            {title}
          </Text>
        ) : null}
        {message ? (
          <Text variant="footnote" color="textMuted" align={isAndroid ? 'left' : 'center'}>
            {message}
          </Text>
        ) : null}
      </View>
    ) : null;

  return (
    <ModalOverlay mounted={mounted} progress={progress} onRequestClose={onClose}>
      <View style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end' }]} pointerEvents="box-none">
        <Animated.View accessibilityViewIsModal onAccessibilityEscape={onClose} style={[isAndroid ? undefined : { paddingHorizontal: spacing.sm, gap: spacing.sm }, { paddingBottom: isAndroid ? 0 : insets.bottom + spacing.sm }, sheet]}>
          <View
            style={{
              backgroundColor: colors.elevated,
              borderRadius: isAndroid ? 0 : radius.md,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
              overflow: 'hidden',
              paddingBottom: isAndroid ? insets.bottom + spacing.sm : 0,
              paddingTop: isAndroid ? spacing.sm : 0,
            }}
          >
            {isAndroid ? <View style={{ alignSelf: 'center', width: 32, height: 4, borderRadius: 2, backgroundColor: colors.lineStrong, marginBottom: spacing.xs }} /> : null}
            {header}
            {options.map((o, i) => (
              <PressableSurface
                key={o.label}
                haptic={false}
                scaleTo={1}
                radius={0}
                accessibilityState={{ disabled: !!o.disabled }}
                disabled={o.disabled}
                onPress={() => pick(o)}
                contentStyle={{
                  minHeight: isAndroid ? layout.minTouch + 12 : layout.minTouch + 14,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: isAndroid ? 'flex-start' : 'center',
                  gap: spacing.lg,
                  paddingHorizontal: spacing.xl,
                  borderTopWidth: !isAndroid && (i > 0 || header) ? StyleSheet.hairlineWidth : 0,
                  borderTopColor: colors.lineStrong,
                  opacity: o.disabled ? 0.4 : 1,
                }}
              >
                <IconLabel
                  label={o.label}
                  icon={isAndroid ? o.icon : undefined}
                  variant={isAndroid ? 'body' : 'title3'}
                  weight={isAndroid ? 'medium' : 'semibold'}
                  color={o.destructive ? 'danger' : isAndroid ? 'text' : 'primary'}
                  iconColor={o.destructive ? 'danger' : 'textMuted'}
                  gap="lg"
                  numberOfLines={1}
                />
              </PressableSurface>
            ))}
          </View>
          {!isAndroid ? (
            <PressableSurface
              haptic={false}
              scaleTo={1}
              onPress={onClose}
              contentStyle={{ minHeight: layout.minTouch + 14, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.elevated }}
            >
              <Text variant="title3" color="primary">
                {cancelLabel}
              </Text>
            </PressableSurface>
          ) : null}
        </Animated.View>
      </View>
    </ModalOverlay>
  );
}
