import { BlurView } from 'expo-blur';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { feedback } from '@/audio';
import { ProgressRing, supportsBlur, Text, toast, useTheme } from '@/design-system';
import { useEntering } from '@/motion';
import { delay } from '@/services';
import { useAuthStore, useProfileStore, useRoleStore } from '@/store';

import { landingFor } from './account-kind';
import { takePendingSignIn } from './api';
import { SessionSteps } from './components/SessionSteps';
import { TruckLoader } from './components/TruckLoader';
import { takePendingHref } from './route-guard';

const MIN_MS = 2400;
const steps = {
  signin: ['Securing your session', 'Syncing your parcels', 'Ready to go'],
  signup: ['Creating your account', 'Setting up your wallet', 'Ready to go'],
} as const;

export function SigningInScreen() {
  const { colors, spacing, layout, isDark, shadow } = useTheme();
  const { width } = useWindowDimensions();
  const entering = useEntering();
  const { via } = useLocalSearchParams<{ via?: string }>();
  const signIn = useAuthStore((s) => s.signIn);
  const lines = via === 'signup' ? steps.signup : steps.signin;
  const [step, setStep] = useState(0);

  useEffect(() => {
    let alive = true;
    const started = Date.now();
    const ticker = setInterval(() => setStep((s) => Math.min(s + 1, lines.length - 1)), MIN_MS / lines.length);
    takePendingSignIn().then(
      async (session) => {
        const rest = MIN_MS - (Date.now() - started);
        if (rest > 0) await delay(rest);
        if (!alive) return;
        feedback.success();
        signIn(session.userId);
        // The address the user signed in with is the one every screen shows.
        useProfileStore.getState().updateProfile({ ...(session.email ? { email: session.email } : {}), ...(session.phone ? { phone: session.phone } : {}) });
        const landing = landingFor({ kind: useAuthStore.getState().accountType, role: useRoleStore.getState().role, signup: via === 'signup' });
        // A protected link opened while signed out resumes after sign-in; new accounts finish setup first.
        router.replace(via === 'signup' ? landing : (takePendingHref() ?? landing));
      },
      (e: unknown) => {
        if (!alive) return;
        toast.error('We couldn’t sign you in', e instanceof Error ? e.message : 'Please try again.');
        if (router.canGoBack()) router.back();
        else router.replace('/welcome');
      },
    );
    return () => {
      alive = false;
      clearInterval(ticker);
    };
  }, [lines.length, signIn, via]);

  const ring = Math.min(240, width - spacing.giant * 2);

  return (
    <View style={{ flex: 1 }} accessibilityViewIsModal>
      {supportsBlur ? <BlurView intensity={48} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} /> : null}
      <LinearGradient colors={colors.gradientHero} locations={[0, 0.5, 1]} style={[StyleSheet.absoluteFill, { opacity: supportsBlur ? 0.82 : 1 }]} />
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: layout.screenGutter + spacing.lg, gap: spacing.xxxl }}>
        <Animated.View entering={entering(0, 'zoom')} style={{ alignSelf: 'center' }}>
          <ProgressRing value={(step + 1) / lines.length} size={ring} strokeWidth={6} duration="slower" accessibilityLabel="Sign-in progress">
            <View style={{ width: ring - spacing.huge, height: ring - spacing.huge, borderRadius: ring, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', ...shadow('md') }}>
              <TruckLoader width={ring * 0.52} />
            </View>
          </ProgressRing>
        </Animated.View>
        <Animated.View entering={entering(1)} style={{ gap: spacing.xl }} accessibilityLiveRegion="polite">
          <View style={{ gap: spacing.xs }}>
            <Text variant="overline" color="primary" uppercase>
              {via === 'signup' ? 'New account' : 'Signing in'}
            </Text>
            <Text variant="title1">{via === 'signup' ? 'Setting up your account' : 'Getting your deliveries ready'}</Text>
          </View>
          <SessionSteps steps={lines} current={step} />
        </Animated.View>
      </View>
    </View>
  );
}
