import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { PromoCard, PromoCardSkeleton, type PromoCardProps } from '../PromoCard';
import { useTheme } from '@/design-system';

export type PromoSlide = Omit<PromoCardProps, 'art' | 'width'> & { id: string; art?: ReactNode };

type SlideProps = { slide: PromoSlide; index: number; x: SharedValue<number>; width: number; interval: number };

function Slide({ slide, index, x, width, interval }: SlideProps) {
  const art = useAnimatedStyle(() => {
    const p = (x.value - index * interval) / interval;
    return { transform: [{ translateX: interpolate(p, [-1, 0, 1], [-40, 0, 40], 'clamp') }, { scale: interpolate(Math.abs(p), [0, 1], [1, 0.82], 'clamp') }] };
  });
  const card = useAnimatedStyle(() => {
    const p = Math.abs((x.value - index * interval) / interval);
    return { opacity: interpolate(p, [0, 1], [1, 0.7], 'clamp'), transform: [{ scale: interpolate(p, [0, 1], [1, 0.94], 'clamp') }] };
  });
  const { art: artNode, ...props } = slide;
  return (
    <Animated.View style={card}>
      <PromoCard {...props} width={width} art={artNode ? <Animated.View style={art}>{artNode}</Animated.View> : undefined} />
    </Animated.View>
  );
}

function Dot({ index, x, interval }: { index: number; x: SharedValue<number>; interval: number }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const p = Math.abs(x.value / interval - index);
    return { width: interpolate(p, [0, 1], [22, 7], 'clamp'), opacity: interpolate(p, [0, 1], [1, 0.35], 'clamp') };
  });
  return <Animated.View style={[{ height: 7, borderRadius: 4, backgroundColor: colors.primaryStrong }, style]} />;
}

export type PromoCarouselProps = { slides: readonly PromoSlide[]; peek?: number };

function useSlideWidth(peek: number) {
  const { layout } = useTheme();
  const { width: screen } = useWindowDimensions();
  return Math.min(screen - layout.screenGutter * 2 - peek, layout.maxContentWidth);
}

export function PromoCarousel({ slides, peek = 28 }: PromoCarouselProps) {
  const { spacing, layout } = useTheme();
  const width = useSlideWidth(peek);
  const gap = spacing.md;
  const interval = width + gap;
  const x = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    x.set(e.contentOffset.x);
  });
  return (
    <View style={{ gap: spacing.md }}>
      <Animated.ScrollView
        horizontal
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={interval}
        decelerationRate="fast"
        disableIntervalMomentum
        style={{ marginHorizontal: -layout.screenGutter }}
        contentContainerStyle={{ paddingHorizontal: layout.screenGutter, gap }}
      >
        {slides.map((s, i) => (
          <Slide key={s.id} slide={s} index={i} x={x} width={width} interval={interval} />
        ))}
      </Animated.ScrollView>
      {slides.length > 1 ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xs + 2 }} importantForAccessibility="no-hide-descendants">
          {slides.map((s, i) => (
            <Dot key={s.id} index={i} x={x} interval={interval} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

// Same slide width, peek, gap and dot row as the loaded carousel.
export function PromoCarouselSkeleton({ peek = 28, dots = 4 }: { peek?: number; dots?: number }) {
  const { spacing, layout, colors } = useTheme();
  const width = useSlideWidth(peek);
  return (
    <View style={{ gap: spacing.md }} accessibilityLabel="Loading offers" accessibilityRole="progressbar">
      <View style={{ flexDirection: 'row', gap: spacing.md, marginHorizontal: -layout.screenGutter, paddingHorizontal: layout.screenGutter, overflow: 'hidden' }}>
        <PromoCardSkeleton width={width} />
        <PromoCardSkeleton width={width} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xs + 2 }}>
        {Array.from({ length: dots }, (_, i) => (
          <View key={i} style={{ width: i === 0 ? 22 : 7, height: 7, borderRadius: 4, backgroundColor: colors.skeleton }} />
        ))}
      </View>
    </View>
  );
}
