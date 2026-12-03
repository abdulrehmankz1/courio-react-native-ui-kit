import { ChevronLeft } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../theme';
import { layout } from '../tokens';
import { HeaderSlot, useBackAction, useCollapse, useHeaderVariant, type HeaderProps } from './Header.shared';
import { Icon } from './Icon';
import { IconLabel } from './IconLabel';
import { PRESS_GUARD_MS, PressableSurface } from './PressableSurface';
import { Text } from './Text';

export type { HeaderProps } from './Header.shared';

export function Header({ title, subtitle, variant: variantProp, large: largeProp, back, backLabel, left, right, transparent: transparentProp, background, scrollY, safeTop = true }: HeaderProps) {
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const onBack = useBackAction(back);
  const variant = useHeaderVariant({ variant: variantProp, large: largeProp, transparent: transparentProp });
  const large = variant === 'large';
  const transparent = variant === 'transparent';
  const { titleStyle, barStyle } = useCollapse(scrollY, large);
  const scrolled = useAnimatedStyle(() => ({ opacity: scrollY ? interpolate(scrollY.value, [0, 40], [0, 1], 'clamp') : 0 }));
  return (
    <Animated.View style={[{ paddingTop: safeTop ? insets.top : 0, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'transparent' }, barStyle]}>
      {transparent ? null : <View style={[StyleSheet.absoluteFill, { backgroundColor: background ?? colors.canvas }]} />}
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.surface }, scrolled]} />
      <View style={{ height: layout.headerHeight, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm }}>
        <HeaderSlot align="left">
          {left ??
            (onBack ? (
              <PressableSurface
                accessibilityLabel={backLabel ? `Back to ${backLabel}` : 'Back'}
                haptic={false}
                pressGuardMs={PRESS_GUARD_MS}
                hitSlop={8}
                onPress={onBack}
                contentStyle={{ flexDirection: 'row', alignItems: 'center', minHeight: layout.minTouch, minWidth: layout.minTouch, paddingEnd: spacing.sm, borderRadius: radius.pill }}
              >
                {backLabel ? (
                  <IconLabel label={backLabel} icon={ChevronLeft} iconSize={28} strokeWidth={2.4} variant="body" color="primary" gap="none" numberOfLines={1} labelStyle={{ marginLeft: -2, maxWidth: 110 }} />
                ) : (
                  <Icon icon={ChevronLeft} size={28} color="primary" strokeWidth={2.4} />
                )}
              </PressableSurface>
            ) : null)}
        </HeaderSlot>
        <Animated.View style={[{ flex: 1, alignItems: 'center', paddingHorizontal: spacing.xs }, titleStyle]} pointerEvents="none">
          {title ? (
            <Text variant="headline" numberOfLines={1} accessibilityRole="header">
              {title}
            </Text>
          ) : null}
          {subtitle && !large ? (
            <Text variant="footnote" color="textMuted" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </Animated.View>
        <HeaderSlot align="right">{right}</HeaderSlot>
      </View>
    </Animated.View>
  );
}
