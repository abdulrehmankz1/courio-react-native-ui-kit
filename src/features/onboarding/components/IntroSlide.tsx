import type { ComponentType, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Text, useTheme } from '@/design-system';
import { onboardingViewBox, type IllustrationProps } from '@/illustrations';

export type IntroLayers = { back: ComponentType<IllustrationProps>; mid: ComponentType<IllustrationProps>; front: ComponentType<IllustrationProps> };

export type IntroSlideData = { key: string; eyebrow: string; title: string; body: string; layers: IntroLayers };

const DEPTH = { back: 0.42, mid: 0.18, front: -0.16 } as const;

function Layer({ depth, position, index, width, children }: { depth: number; position: SharedValue<number>; index: number; width: number; children: ReactNode }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: (position.value - index) * width * depth }] }));
  return <Animated.View style={[StyleSheet.absoluteFill, style]}>{children}</Animated.View>;
}

export type IntroSlideProps = { slide: IntroSlideData; index: number; position: SharedValue<number>; width: number; artHeight: number };

export function IntroSlide({ slide, index, position, width, artHeight }: IntroSlideProps) {
  const { illustration, spacing, layout } = useTheme();
  const artWidth = Math.min(width - layout.screenGutter * 2, (artHeight * onboardingViewBox[0]) / onboardingViewBox[1]);
  const art = { width: artWidth, height: (artWidth * onboardingViewBox[1]) / onboardingViewBox[0] };
  const copy = useAnimatedStyle(() => {
    const d = position.value - index;
    return { opacity: interpolate(Math.abs(d), [0, 0.6], [1, 0], 'clamp'), transform: [{ translateX: d * -width * 0.12 }] };
  });
  const { back: Back, mid: Mid, front: Front } = slide.layers;
  return (
    <View style={{ width, flex: 1, overflow: 'hidden' }}>
      <View style={{ height: artHeight, alignItems: 'center', justifyContent: 'center' }} accessible accessibilityRole="image" accessibilityLabel={slide.title}>
        <View style={art}>
          <Layer depth={DEPTH.back} position={position} index={index} width={width}>
            <Back {...art} palette={illustration} />
          </Layer>
          <Layer depth={DEPTH.mid} position={position} index={index} width={width}>
            <Mid {...art} palette={illustration} />
          </Layer>
          <Layer depth={DEPTH.front} position={position} index={index} width={width}>
            <Front {...art} palette={illustration} />
          </Layer>
        </View>
      </View>
      <Animated.View style={[{ paddingHorizontal: layout.screenGutter, gap: spacing.md, paddingTop: spacing.xxl }, copy]}>
        <Text variant="overline" color="primary" uppercase>
          {slide.eyebrow}
        </Text>
        <Text variant="largeTitle">{slide.title}</Text>
        <Text variant="body" color="textMuted">
          {slide.body}
        </Text>
      </Animated.View>
    </View>
  );
}
