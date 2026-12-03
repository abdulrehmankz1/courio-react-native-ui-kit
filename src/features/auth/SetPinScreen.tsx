import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import Animated from 'react-native-reanimated';

import { announce, ErrorText } from '@/accessibility';
import { PinPad, type PinStatus } from '@/components';
import { Button, goBack, Screen, Stepper, Text, toast, useTheme } from '@/design-system';
import { useEntering, useTimeout } from '@/motion';
import { PIN_MAX_ATTEMPTS, resetSession, useAuthStore } from '@/store';

import { biometricAvailable } from './biometric';
import { wrongPinMessage } from './LockScreen';
import { checkPin, PIN_LENGTH } from './pin-store';
import { SETUP_STEPS } from './setup-steps';

const copy = {
  current: { title: 'Enter your current PIN', body: 'Confirm it’s you before you make this change.' },
  create: { title: 'Create your app PIN', body: 'Four digits to open Courio and confirm payments.' },
  confirm: { title: 'Enter it once more', body: 'Just making sure it’s the one you meant.' },
  mismatch: { title: 'Those didn’t match', body: 'Let’s start over. Choose four new digits.' },
} as const;

const now = () => Date.now();

export function SetPinScreen() {
  const { spacing } = useTheme();
  const entering = useEntering();
  const { change: changeParam, off: offParam } = useLocalSearchParams<{ change?: string; off?: string }>();
  const off = !!offParam;
  const change = changeParam || offParam;
  const savePin = useAuthStore((s) => s.savePin);
  const hadPin = useAuthStore((s) => s.pinSet);
  const [phase, setPhase] = useState<keyof typeof copy>(change && hadPin ? 'current' : 'create');
  const [currentError, setCurrentError] = useState<string | null>(null);
  const [first, setFirst] = useState('');
  const [value, setValue] = useState('');
  const [status, setStatus] = useState<PinStatus>('idle');
  const later = useTimeout();

  const leave = () => {
    if (change) goBack();
    else if (biometricAvailable) router.push('/biometric');
    else router.push({ pathname: '/signing-in', params: { via: 'signup' } });
  };

  // Changing a PIN first proves the current one, so a borrowed unlocked phone cannot take over the lock.
  const onCurrent = async (pin: string) => {
    const auth = useAuthStore.getState();
    if ((auth.pinLockedUntil ?? 0) > now()) {
      later(() => setValue(''), 200);
      toast.error('Too many tries', 'Wait a moment, then try again.');
      return;
    }
    const result = await checkPin(pin);
    if (result === 'match') {
      auth.clearPinFailures();
      if (off) return turnOff();
      setCurrentError(null);
      setPhase('create');
      announce(`${copy.create.title}. ${copy.create.body}`);
      later(() => setValue(''), 180);
      return;
    }
    const count = result === 'missing' ? PIN_MAX_ATTEMPTS : auth.recordPinFailure();
    if (count >= PIN_MAX_ATTEMPTS) {
      toast.error('PIN check failed', 'For your security, log in with your password.');
      void resetSession();
      router.replace('/login');
      return;
    }
    setStatus('error');
    setCurrentError(wrongPinMessage(count));
    announce(wrongPinMessage(count), { priority: 'high', dedupe: false });
    later(() => setValue(''), 420);
  };

  // Removes the PIN and its keychain item; the session stays signed in and unlocked.
  const turnOff = async () => {
    const auth = useAuthStore.getState();
    setStatus('success');
    await auth.clearPin();
    auth.setBiometricEnabled(false);
    auth.unlock();
    toast.success('App PIN turned off');
    announce('App PIN turned off', { priority: 'high' });
    later(leave, 400);
  };

  const onChange = (next: string) => {
    setValue(next);
    if (status === 'error') setStatus('idle');
  };

  const onComplete = async (pin: string) => {
    if (phase === 'current') return onCurrent(pin);
    if (phase !== 'confirm') {
      setFirst(pin);
      setPhase('confirm');
      announce(`${copy.confirm.title}. ${copy.confirm.body}`);
      later(() => setValue(''), 180);
      return;
    }
    if (pin !== first) {
      setStatus('error');
      setPhase('mismatch');
      setFirst('');
      announce(`${copy.mismatch.title}. ${copy.mismatch.body}`, { priority: 'high', dedupe: false });
      later(() => setValue(''), 420);
      return;
    }
    setStatus('success');
    try {
      await savePin(pin);
    } catch {
      setStatus('error');
      later(() => setValue(''), 420);
      toast.error('Couldn’t save your PIN', 'Try again in a moment.');
      return;
    }
    later(leave, 520);
  };

  return (
    <Screen
      header={{ back: true, variant: 'transparent', right: change ? null : <Button label="Skip" variant="ghost" size="sm" fullWidth={false} onPress={leave} /> }}
      scroll={false}
      contentStyle={{ paddingBottom: spacing.xl }}
    >
      {change ? null : <Stepper steps={SETUP_STEPS} current={2} showLabels />}
      <PinPad
        value={value}
        onChange={onChange}
        onComplete={onComplete}
        length={PIN_LENGTH}
        status={status}
        disabled={status === 'success'}
        header={
          <Animated.View key={phase} entering={entering(0)} style={{ gap: spacing.sm }}>
            <Text variant="title1" align="center">
              {copy[phase].title}
            </Text>
            {phase === 'mismatch' || (phase === 'current' && currentError) ? (
              <ErrorText variant="body" align="center" live={false}>
                {phase === 'current' ? (currentError ?? '') : copy.mismatch.body}
              </ErrorText>
            ) : (
              <Text variant="body" color="textMuted" align="center">
                {copy[phase].body}
              </Text>
            )}
          </Animated.View>
        }
      />
    </Screen>
  );
}
