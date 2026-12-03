import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';

import { announce, ErrorText } from '@/accessibility';
import { MeAvatar, PinPad, type PinStatus } from '@/components';
import { Button, layout, Screen, Skeleton, Text, toast, useTheme } from '@/design-system';
import { useProfile } from '@/features/profile/use-profile';
import { haptic, StaggerItem, useNow, useTimeout } from '@/motion';
import { DEMO_MODE } from '@/services';
import { PIN_MAX_ATTEMPTS, pinTriesLeft, resetSession, useAuthStore } from '@/store';

import { DEMO_PIN } from './api';
import { biometric, biometricAvailable } from './biometric';
import { checkPin, PIN_LENGTH } from './pin-store';
import { takePendingHref } from './route-guard';

// Wrong-PIN line with the tries left before the next pause or the sign-out.
export function wrongPinMessage(failures: number) {
  const left = pinTriesLeft(failures);
  const lastRound = PIN_MAX_ATTEMPTS - failures === left;
  if (left === 1 && lastRound) return 'Wrong PIN. One more wrong try signs you out.';
  return `Wrong PIN. ${left} ${left === 1 ? 'try' : 'tries'} left${lastRound ? '' : ' before a short pause'}.`;
}

export function LockScreen() {
  const { spacing } = useTheme();
  const { user } = useProfile();
  const biometricEnabled = useAuthStore((s) => s.biometricEnabled);
  const hasPin = useAuthStore((s) => s.pinSet);
  const failures = useAuthStore((s) => s.pinFailures);
  const lockedUntil = useAuthStore((s) => s.pinLockedUntil);
  const unlock = useAuthStore((s) => s.unlock);
  const recordPinFailure = useAuthStore((s) => s.recordPinFailure);
  const clearPinFailures = useAuthStore((s) => s.clearPinFailures);
  const later = useTimeout();
  const [value, setValue] = useState('');
  const [status, setStatus] = useState<PinStatus>('idle');
  const now = useNow(1000, lockedUntil !== null);
  const wait = lockedUntil !== null && lockedUntil > now ? Math.ceil((lockedUntil - now) / 1000) : 0;

  // Hardware back must never pop to a route behind the lock.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  const enter = () => {
    clearPinFailures();
    unlock();
    router.replace(takePendingHref() ?? '/home');
  };

  const logInWithPassword = () => {
    void resetSession();
    router.replace('/login');
  };

  const onComplete = async (pin: string) => {
    if (wait > 0) return;
    const result = await checkPin(pin);
    if (result === 'missing') {
      toast.error('Your PIN needs resetting', 'Log in with your password to set a new PIN.');
      logInWithPassword();
      return;
    }
    if (result === 'match') {
      setStatus('success');
      later(enter, 360);
      return;
    }
    const count = recordPinFailure();
    setStatus('error');
    const paused = (useAuthStore.getState().pinLockedUntil ?? 0) > Date.now();
    if (!paused && count < PIN_MAX_ATTEMPTS) announce(wrongPinMessage(count), { priority: 'high', dedupe: false });
    later(() => setValue(''), 420);
    if (count >= PIN_MAX_ATTEMPTS) {
      toast.error('Too many attempts', 'For your security, log in with your password.');
      logInWithPassword();
    }
  };

  // Demo-simulated: expo-local-authentication is not installed, so this succeeds after a short pause without a real biometric check.
  const onBiometric = () => {
    if (wait > 0) return;
    haptic('light');
    later(() => {
      setStatus('success');
      later(enter, 300);
    }, 700);
  };

  const onBiometricOff = () => toast.show({ title: `${biometric.title} is off`, message: 'Turn it on in Settings › Security after you unlock.', tone: 'info' });

  const locked = wait > 0;
  // The countdown ticks every second, so it is spoken once when the pause starts.
  useEffect(() => {
    if (lockedUntil !== null && lockedUntil > Date.now()) announce(`Too many tries. Try again in ${Math.ceil((lockedUntil - Date.now()) / 1000)} seconds.`, { priority: 'high', dedupe: false });
  }, [lockedUntil]);
  return (
    <Screen scroll={false} contentStyle={{ paddingBottom: spacing.sm }}>
      <PinPad
        value={value}
        onChange={(v) => {
          setValue(v);
          if (status === 'error') setStatus('idle');
        }}
        onComplete={onComplete}
        length={PIN_LENGTH}
        status={status}
        disabled={status === 'success' || wait > 0}
        biometric={biometricAvailable ? { icon: biometric.icon, label: `Unlock with ${biometric.name}`, onPress: biometricEnabled ? onBiometric : onBiometricOff } : undefined}
        header={
          <StaggerItem index={0} style={{ alignItems: 'center', gap: spacing.md }}>
            {user ? <MeAvatar name={user.name} size="xl" ring /> : <Skeleton circle={layout.avatarSize.xl} />}
            <View style={{ alignItems: 'center', gap: spacing.xs }}>
              <Text variant="title2" align="center">
                {user ? `Hi ${user.firstName}` : 'Unlock Courio'}
              </Text>
              {locked ? (
                <ErrorText variant="body" align="center" live={false}>{`Too many tries. Try again in ${wait}s.`}</ErrorText>
              ) : status === 'error' ? (
                <ErrorText variant="body" align="center" live={false}>
                  {wrongPinMessage(failures)}
                </ErrorText>
              ) : (
                <Text variant="body" color="textMuted" align="center">
                  Enter your PIN to unlock Courio
                </Text>
              )}
            </View>
          </StaggerItem>
        }
      />
      <View style={{ alignItems: 'center' }}>
        <Button label="Forgot PIN? Log in with password" variant="ghost" size="sm" fullWidth={false} onPress={logInWithPassword} style={{ alignSelf: 'center' }} />
        {hasPin || !DEMO_MODE ? null : (
          <Text variant="footnote" color="textSubtle">
            Demo PIN {DEMO_PIN}
          </Text>
        )}
      </View>
    </Screen>
  );
}
