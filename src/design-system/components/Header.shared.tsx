import { router } from 'expo-router';
import { CanGoBackContext } from 'expo-router/build/react-navigation/core/CanGoBackContext';
import { createContext, useContext, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { useTheme } from '../theme';
import { layout } from '../tokens';
import { Text } from './Text';

// `large` for hubs and lists, `standard` for tasks and wizard steps, `transparent` for auth, hero and system screens.
export type HeaderVariant = 'standard' | 'large' | 'transparent';

export type HeaderProps = {
  title?: string;
  subtitle?: string;
  variant?: HeaderVariant;
  // Shorthand for `variant="large"`.
  large?: boolean;
  back?: boolean | (() => void);
  backLabel?: string;
  left?: ReactNode;
  right?: ReactNode;
  // Shorthand for `variant="transparent"` (`false` forces `standard`).
  transparent?: boolean;
  // Bar colour at rest; `Screen` passes its own background so the bar never reads as a separate band.
  background?: string;
  scrollY?: SharedValue<number>;
  safeTop?: boolean;
};

const HeaderDefaultsContext = createContext<HeaderVariant>('standard');

// Stack-level default variant for every screen below that does not choose one.
export function HeaderDefaults({ variant, children }: { variant: HeaderVariant; children: ReactNode }) {
  return <HeaderDefaultsContext.Provider value={variant}>{children}</HeaderDefaultsContext.Provider>;
}

export function resolveHeaderVariant(props: Pick<HeaderProps, 'variant' | 'large' | 'transparent'>, fallback: HeaderVariant): HeaderVariant {
  if (props.variant) return props.variant;
  if (props.large) return 'large';
  if (props.transparent !== undefined) return props.transparent ? 'transparent' : 'standard';
  return fallback;
}

export function useHeaderVariant(props: Pick<HeaderProps, 'variant' | 'large' | 'transparent'>, fallback?: HeaderVariant) {
  const stackDefault = useContext(HeaderDefaultsContext);
  return resolveHeaderVariant(props, fallback ?? stackDefault);
}

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function resolveBack(back: HeaderProps['back'], canGoBack: boolean) {
  if (back === false) return null;
  if (typeof back === 'function') return back;
  if (back === true || canGoBack) return goBack;
  return null;
}

// Same source as `useCanGoBack()`, but falls back to "no history" outside the router (isolated renders, previews).
export function useBackAction(back: HeaderProps['back']) {
  return resolveBack(back, useContext(CanGoBackContext) ?? false);
}

export const COLLAPSE_START = layout.largeTitleHeight - 16;
export const COLLAPSE_END = layout.largeTitleHeight + 4;

export function useCollapse(scrollY: SharedValue<number> | undefined, large: boolean | undefined) {
  const { colors } = useTheme();
  const hairline = colors.lineStrong;
  const titleStyle = useAnimatedStyle(() => {
    if (!large || !scrollY) return { opacity: 1 };
    return { opacity: interpolate(scrollY.value, [COLLAPSE_START, COLLAPSE_END], [0, 1], 'clamp') };
  });
  const barStyle = useAnimatedStyle(() => {
    const y = scrollY ? scrollY.value : 0;
    return { borderBottomColor: interpolateColor(interpolate(y, [0, 12], [0, 1], 'clamp'), [0, 1], [`${hairline.slice(0, 7)}00`, hairline]) };
  });
  return { titleStyle, barStyle, scrolled: scrollY };
}

export function LargeTitle({ title, subtitle, scrollY }: { title: string; subtitle?: string; scrollY?: SharedValue<number> }) {
  const { spacing } = useTheme();
  const style = useAnimatedStyle(() => {
    const y = scrollY ? scrollY.value : 0;
    return {
      opacity: interpolate(y, [0, COLLAPSE_END], [1, 0], 'clamp'),
      transform: [{ scale: interpolate(y, [-120, 0], [1.08, 1], 'clamp') }, { translateX: interpolate(y, [-120, 0], [10, 0], 'clamp') }],
    };
  });
  return (
    <Animated.View style={[{ minHeight: layout.largeTitleHeight, justifyContent: 'flex-end', paddingBottom: spacing.sm, transformOrigin: 'left' }, style]}>
      <Text variant="largeTitle" numberOfLines={2}>
        {title}
      </Text>
      {subtitle ? (
        <Text variant="callout" color="textMuted">
          {subtitle}
        </Text>
      ) : null}
    </Animated.View>
  );
}

export function HeaderSlot({ children, align }: { children?: ReactNode; align: 'left' | 'right' }) {
  return <View style={{ minWidth: layout.minTouch, flexDirection: 'row', alignItems: 'center', justifyContent: align === 'left' ? 'flex-start' : 'flex-end' }}>{children}</View>;
}
