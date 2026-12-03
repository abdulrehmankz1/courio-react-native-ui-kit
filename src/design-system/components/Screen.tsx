import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import type { ReactElement, ReactNode, Ref } from 'react';
import { KeyboardAvoidingView, StyleSheet, View, type RefreshControlProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue, type AnimatedRef, type SharedValue } from 'react-native-reanimated';
import { isIOS } from '../platform';
import { screenBottomClearance, useScreenInsets } from '../safe-area';
import { useTheme } from '../theme';
import { layout, spacing, type SpacingToken } from '../tokens';
import { Header, type HeaderProps } from './Header';
import { LargeTitle, useHeaderVariant } from './Header.shared';
import { RefreshTruck, useQuietRefreshControl } from './RefreshTruck';
import { StickyFooter } from './StickyFooter';

const noop = () => undefined;

// Vertical gap between the content children: rowGap wins over gap, as in Yoga.
export function contentGap(style: ViewStyle, fallback: number) {
  if (typeof style.rowGap === 'number') return style.rowGap;
  if (typeof style.gap === 'number') return style.gap;
  return fallback;
}

export type ScreenBackground = 'canvas' | 'surface' | 'peach' | 'hero' | 'primary';

export type ScreenProps = {
  children?: ReactNode;
  header?: HeaderProps | false;
  scroll?: boolean;
  background?: ScreenBackground;
  padded?: boolean;
  gap?: SpacingToken;
  footer?: ReactNode;
  keyboard?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  // Spoken and shown beside the refresh truck while `refreshing`.
  refreshLabel?: string;
  // Replaces the built-in pull-to-refresh control (and its truck) entirely.
  refreshControl?: ReactElement<RefreshControlProps>;
  safeTop?: boolean;
  safeBottom?: boolean;
  statusBar?: 'light' | 'dark' | 'auto';
  scrollY?: SharedValue<number>;
  scrollRef?: AnimatedRef<Animated.ScrollView> | Ref<Animated.ScrollView>;
  contentStyle?: StyleProp<ViewStyle>;
  overlay?: ReactNode;
};

export function Screen({
  children,
  header,
  scroll = true,
  background = 'canvas',
  padded = true,
  gap = 'lg',
  footer,
  keyboard = true,
  refreshing,
  onRefresh,
  refreshLabel,
  refreshControl,
  safeTop = true,
  safeBottom = true,
  statusBar,
  scrollY: externalScrollY,
  scrollRef,
  contentStyle,
  overlay,
}: ScreenProps) {
  const { colors } = useTheme();
  const insets = useScreenInsets();
  const internalY = useSharedValue(0);
  const scrollY = externalScrollY ?? internalY;
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const bg = { canvas: colors.canvas, surface: colors.surface, peach: colors.peachSoft, hero: colors.canvas, primary: colors.primary }[background];
  const variant = useHeaderVariant(header || {}, background === 'hero' || background === 'peach' ? 'transparent' : undefined);
  const headerProps: HeaderProps | null = header ? { ...header, variant, large: variant === 'large', transparent: variant === 'transparent', background: header.background ?? bg, scrollY: header.scrollY ?? scrollY } : null;
  const showLargeTitle = variant === 'large' && !!headerProps?.title;
  const topPad = headerProps ? 0 : safeTop ? insets.top : 0;
  const bleed = !scroll && !padded && !footer;
  // A caller's paddingBottom sets the gap only; the inset and tab bar clearance are always added on top.
  const { paddingBottom: gapOverride, ...restContent } = StyleSheet.flatten(contentStyle) ?? {};
  const endGap = typeof gapOverride === 'number' ? gapOverride : footer ? spacing.xl : bleed ? 0 : spacing.xxl;
  const bottomPad = endGap + (footer ? 0 : safeBottom ? screenBottomClearance(insets) : 0);
  // The truck cancels the gap the container really uses, including a caller's contentStyle gap.
  const rowGap = contentGap(restContent, spacing[gap]);
  const quietRefresh = useQuietRefreshControl(!!refreshing, onRefresh ?? noop);
  const truck = onRefresh && !refreshControl ? <RefreshTruck refreshing={!!refreshing} label={refreshLabel} collapseGap={rowGap} /> : null;

  const body: StyleProp<ViewStyle> = [
    { paddingLeft: (padded ? layout.screenGutter : 0) + insets.left, paddingRight: (padded ? layout.screenGutter : 0) + insets.right, gap: spacing[gap], paddingTop: topPad + (headerProps && !showLargeTitle ? spacing.sm : 0), paddingBottom: bottomPad },
    restContent,
  ];

  const largeTitle = showLargeTitle && headerProps?.title ? (
    <View style={{ paddingHorizontal: padded ? 0 : layout.screenGutter }}>
      <LargeTitle title={headerProps.title} subtitle={headerProps.subtitle} scrollY={scrollY} />
    </View>
  ) : null;

  const content = scroll ? (
    <Animated.ScrollView
      testID="screen-body"
      ref={scrollRef as Ref<Animated.ScrollView>}
      onScroll={onScroll}
      scrollEventThrottle={16}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={isIOS ? 'interactive' : 'on-drag'}
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl ?? (onRefresh ? quietRefresh : undefined)}
      contentContainerStyle={[{ flexGrow: 1 }, body]}
    >
      {truck}
      {largeTitle}
      {children}
    </Animated.ScrollView>
  ) : (
    <View testID="screen-body" style={[{ flex: 1 }, body]}>
      {largeTitle}
      {children}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      {statusBar ? <StatusBar style={statusBar} /> : null}
      {background === 'hero' || background === 'peach' ? (
        <LinearGradient colors={colors.gradientHero} locations={[0, 0.55, 1]} style={[StyleSheet.absoluteFill, { bottom: background === 'hero' ? '40%' : 0 }]} pointerEvents="none" />
      ) : null}
      {headerProps ? <Header {...headerProps} /> : null}
      {keyboard ? (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" keyboardVerticalOffset={0}>
          {content}
          {footer ? <StickyFooter>{footer}</StickyFooter> : null}
        </KeyboardAvoidingView>
      ) : (
        <>
          {content}
          {footer ? <StickyFooter>{footer}</StickyFooter> : null}
        </>
      )}
      {overlay}
    </View>
  );
}
