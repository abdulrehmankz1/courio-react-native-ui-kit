import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import { playLaunchSound } from '@/audio';
import { Text, useTheme } from '@/design-system';
import { Logo, Wordmark } from '@/illustrations';
import { durations, easings, springs, timing, useReduceMotion } from '@/motion';
import { useAuthStore, useOnboardingStore, useStoresHydrated } from '@/store';

import { SplashScene } from './components/SplashScene';
import { resolveLaunchRoute } from './launch';

const RIDE_MS = durations.ambient + durations.slow;
const HOLD_MS = RIDE_MS + durations.slower + durations.slow;
// The jingle's closing chord lands as the logo settles.
const JINGLE_AT_MS = RIDE_MS - 900;

export function SplashScreen() {
  const { colors, illustration, spacing, isDark } = useTheme();
  const reduce = useReduceMotion();
  const hydrated = useStoresHydrated();
  const [ready, setReady] = useState(false);
  const ride = useSharedValue(0);
  const settle = useSharedValue(0);
  const brand = useSharedValue(0);
  const background = isDark ? colors.canvas : colors.peachSoft;

  useEffect(() => {
    if (reduce) {
      ride.value = 1;
      settle.value = 1;
      brand.value = withTiming(1, timing('slow'));
    } else {
      ride.value = withTiming(1, { duration: RIDE_MS, easing: easings.inOut });
      settle.value = withDelay(RIDE_MS - durations.slow, withTiming(1, timing('slower')));
      brand.value = withDelay(RIDE_MS - durations.base, withSpring(1, springs.gentle));
    }
    const id = setTimeout(() => setReady(true), reduce ? durations.slower + durations.slow : HOLD_MS);
    const jingle = setTimeout(playLaunchSound, reduce ? 0 : JINGLE_AT_MS);
    return () => {
      clearTimeout(id);
      clearTimeout(jingle);
    };
  }, [brand, reduce, ride, settle]);

  useEffect(() => {
    if (!ready || !hydrated) return;
    const { status, pinSet, lock } = useAuthStore.getState();
    const target = resolveLaunchRoute({ hasOnboarded: useOnboardingStore.getState().hasOnboarded, status, pinSet });
    if (target === '/lock') lock();
    // The root anchor keeps the tabs under the splash; drop them so launch leaves a single-screen history.
    if (router.canDismiss()) router.dismissAll();
    router.replace(target);
  }, [hydrated, ready]);

  const mark = useAnimatedStyle(() => ({
    opacity: brand.value,
    transform: [{ translateY: interpolate(brand.value, [0, 1], [reduce ? 0 : 28, 0]) }, { scale: interpolate(brand.value, [0, 1], [reduce ? 1 : 0.82, 1]) }],
  }));
  const word = useAnimatedStyle(() => ({
    opacity: interpolate(brand.value, [0.35, 1], [0, 1], 'clamp'),
    transform: [{ translateY: interpolate(brand.value, [0, 1], [reduce ? 0 : 18, 0]) }],
  }));

  return (
    <View style={{ flex: 1, backgroundColor: background }} accessible accessibilityLabel="Courio is starting" accessibilityRole="progressbar">
      <SplashScene ride={ride} settle={settle} background={background} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg }}>
        <Animated.View style={mark}>
          <Logo size={88} palette={illustration} />
        </Animated.View>
        <Animated.View style={[{ alignItems: 'center', gap: spacing.sm }, word]}>
          <Wordmark width={148} palette={illustration} />
          <Text variant="callout" color="textMuted" align="center">
            Parcels across town or across borders
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}
