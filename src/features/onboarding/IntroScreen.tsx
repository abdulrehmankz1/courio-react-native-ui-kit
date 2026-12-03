import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedReaction, useAnimatedRef, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Button, Screen, useTheme } from '@/design-system';
import { onboardLayers } from '@/illustrations';
import { haptic } from '@/motion';

import { IntroSlide, type IntroSlideData } from './components/IntroSlide';
import { PageDots } from './components/PageDots';

const slides: readonly IntroSlideData[] = [
  { key: 'send', eyebrow: 'Send', title: 'Door to door, in a few taps', body: 'Documents, gifts or a forgotten charger. Book a courier in under a minute with an upfront price.', layers: onboardLayers.send },
  { key: 'track', eyebrow: 'Track', title: 'Follow every turn live', body: 'Watch your courier on the map, message them, and get a heads-up two stops before they arrive.', layers: onboardLayers.track },
  { key: 'deliver', eyebrow: 'Deliver', title: 'Proof at the doorstep', body: 'Photo and signature on hand-off, a receipt in your inbox, and a rating that keeps quality high.', layers: onboardLayers.deliver },
];

export function IntroScreen() {
  const { spacing, layout } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const position = useSharedValue(0);
  const [page, setPage] = useState(0);
  const pageRef = useRef(0);
  const last = page === slides.length - 1;

  const onScroll = useAnimatedScrollHandler((e) => {
    position.value = e.contentOffset.x / width;
  });

  const onPage = (p: number) => {
    if (p === pageRef.current) return;
    pageRef.current = p;
    setPage(p);
    haptic('selection');
  };
  useAnimatedReaction(
    () => Math.round(position.value),
    (p, prev) => {
      if (p !== prev) scheduleOnRN(onPage, p);
    },
  );

  const finish = () => router.push('/location');
  const next = () => (last ? finish() : scrollRef.current?.scrollTo({ x: (page + 1) * width, animated: true }));

  return (
    <Screen
      background="hero"
      scroll={false}
      padded={false}
      safeTop={false}
      header={{ back: true, right: last ? null : <Button label="Skip" variant="ghost" size="sm" fullWidth={false} onPress={finish} /> }}
      footer={
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg, paddingBottom: spacing.xs }}>
          <PageDots count={slides.length} position={position} current={page} />
          <Button label={last ? 'Get started' : 'Next'} rightIcon={ArrowRight} fullWidth={false} onPress={next} style={{ minWidth: 148 }} />
        </View>
      }
    >
      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      >
        {slides.map((s, i) => (
          <IntroSlide key={s.key} slide={s} index={i} position={position} width={width} artHeight={Math.max(240, height * 0.54 - insets.top - layout.headerHeight * 0.3)} />
        ))}
      </Animated.ScrollView>
    </Screen>
  );
}
