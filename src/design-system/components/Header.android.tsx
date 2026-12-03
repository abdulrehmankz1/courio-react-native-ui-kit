import { ArrowLeft } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../theme';
import { layout } from '../tokens';
import { HeaderSlot, useBackAction, useCollapse, useHeaderVariant, type HeaderProps } from './Header.shared';
import { IconButton } from './IconButton';
import { Text } from './Text';

export type { HeaderProps } from './Header.shared';

export function Header({ title, subtitle, variant: variantProp, large: largeProp, back, left, right, transparent: transparentProp, background, scrollY, safeTop = true }: HeaderProps) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const onBack = useBackAction(back);
  const variant = useHeaderVariant({ variant: variantProp, large: largeProp, transparent: transparentProp });
  const large = variant === 'large';
  const { titleStyle } = useCollapse(scrollY, large);
  const rest = background ?? colors.canvas;
  const base = variant === 'transparent' ? `${rest.slice(0, 7)}00` : rest;
  const bar = useAnimatedStyle(() => {
    const y = scrollY ? scrollY.value : 0;
    return {
      backgroundColor: interpolateColor(interpolate(y, [0, 24], [0, 1], 'clamp'), [0, 1], [base, colors.surface]),
      elevation: interpolate(y, [0, 24], [0, 3], 'clamp'),
    };
  });
  return (
    <Animated.View style={[{ paddingTop: safeTop ? insets.top : 0 }, bar]}>
      <View style={{ height: layout.headerHeight, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xs, gap: spacing.xs }}>
        {left || onBack ? <HeaderSlot align="left">{left ?? (onBack ? <IconButton icon={ArrowLeft} label="Navigate up" onPress={onBack} size="lg" /> : null)}</HeaderSlot> : <View style={{ width: spacing.md }} />}
        <Animated.View style={[{ flex: 1, paddingHorizontal: spacing.xs }, titleStyle]} pointerEvents="none">
          {title ? (
            <Text variant="title3" weight="semibold" numberOfLines={1} accessibilityRole="header">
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
      <View style={{ height: StyleSheet.hairlineWidth }} />
    </Animated.View>
  );
}
