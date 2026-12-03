import { router } from 'expo-router';

import { Button, Card, Text, useTheme } from '@/design-system';
import { SecurityShield } from '@/illustrations';
import { resetSession } from '@/store';

import { SystemStateLayout } from './components/SystemStateLayout';

export function SessionExpiredScreen() {
  const { illustration } = useTheme();
  const go = (href: '/login' | '/welcome') => {
    void resetSession();
    router.replace(href);
  };
  return (
    <SystemStateLayout
      art={<SecurityShield width={220} palette={illustration} />}
      eyebrow="Signed out"
      title="Your session has ended"
      message="For your security we sign you out after 30 days without activity, or when your account is opened on a new device."
      footer={
        <>
          <Button label="Log in again" onPress={() => go('/login')} />
          <Button label="Back to start" variant="ghost" onPress={() => go('/welcome')} />
        </>
      }
    >
      <Card variant="outlined" padding="lg">
        <Text variant="callout" color="textMuted">
          Your deliveries, saved addresses and wallet balance are safe and waiting for you.
        </Text>
      </Card>
    </SystemStateLayout>
  );
}
