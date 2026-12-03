import { router } from 'expo-router';
import { Lock, Zap } from 'lucide-react-native';
import { useState } from 'react';

import { Button, goBack, IconLabel, useTheme } from '@/design-system';
import { haptic, StaggerItem } from '@/motion';
import { delay } from '@/services';
import { useAuthStore } from '@/store';

import { biometric } from './biometric';
import { BiometricScanner } from './components/BiometricScanner';
import { FlowScreen } from './components/FlowScreen';

const perks = [
  { icon: Zap, text: 'Open Courio in under a second' },
  { icon: Lock, text: 'Approve payments without typing anything' },
] as const;

export function BiometricScreen() {
  const { spacing } = useTheme();
  const status = useAuthStore((s) => s.status);
  const setBiometricEnabled = useAuthStore((s) => s.setBiometricEnabled);
  const [phase, setPhase] = useState<'idle' | 'scanning' | 'done'>('idle');

  const next = () => (status === 'signedIn' ? goBack() : router.push({ pathname: '/signing-in', params: { via: 'signup' } }));

  // Demo: call expo-local-authentication authenticateAsync() here in a real app.
  const enable = async () => {
    setPhase('scanning');
    await delay(1800);
    setPhase('done');
    haptic('success');
    setBiometricEnabled(true);
    await delay(900);
    next();
  };

  return (
    <FlowScreen
      back={phase === 'idle'}
      background="hero"
      art={<BiometricScanner width={220} done={phase === 'done'} />}
      title={phase === 'done' ? 'You’re all set' : `Unlock with ${biometric.name}`}
      subtitle={phase === 'scanning' ? biometric.hint : 'Your biometric data never leaves this device. We only get a yes or no.'}
      actions={
        <>
          <Button label={phase === 'done' ? `${biometric.title} is on` : `Turn on ${biometric.name}`} leftIcon={biometric.icon} onPress={enable} loading={phase === 'scanning'} disabled={phase === 'done'} />
          <Button label="Maybe later" variant="ghost" onPress={next} disabled={phase !== 'idle'} />
        </>
      }
    >
      <StaggerItem index={2} style={{ gap: spacing.md }}>
        {perks.map((p) => (
          <IconLabel key={p.text} icon={p.icon} iconColor="primary" label={p.text} variant="callout" />
        ))}
      </StaggerItem>
    </FlowScreen>
  );
}
