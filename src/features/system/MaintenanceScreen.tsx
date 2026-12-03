import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Card, ProgressBar, Text, toast, useTheme } from '@/design-system';
import { Maintenance } from '@/illustrations';
import { delay, formatTime, minutesAfter } from '@/services';

import { SystemStateLayout } from './components/SystemStateLayout';

const ELAPSED_MIN = 15;
const LEFT_MIN = 25;

export function MaintenanceScreen() {
  const { illustration, spacing } = useTheme();
  const [checking, setChecking] = useState(false);
  const [{ startedAt, backAt }] = useState(() => ({ startedAt: minutesAfter(-ELAPSED_MIN), backAt: minutesAfter(LEFT_MIN) }));

  const check = async () => {
    setChecking(true);
    await delay(900);
    setChecking(false);
    toast.show({ title: 'Still upgrading', message: `We expect to be back by ${formatTime(backAt)}.`, tone: 'info' });
  };

  return (
    <SystemStateLayout
      art={<Maintenance width={220} palette={illustration} />}
      eyebrow="Scheduled maintenance"
      title="We’ll be right back"
      message="We’re upgrading booking and payments. Couriers already on the road keep delivering, and live tracking still works."
      footer={
        <>
          <Button label="Check again" onPress={check} loading={checking} />
          <Button label="Track a parcel" variant="ghost" onPress={() => router.push('/track/guest')} />
        </>
      }
    >
      <Card variant="outlined" padding="lg">
        <View style={{ gap: spacing.md }}>
          <Text variant="headline">About {LEFT_MIN} min left</Text>
          <ProgressBar value={ELAPSED_MIN / (ELAPSED_MIN + LEFT_MIN)} accessibilityLabel={`Maintenance window, about ${LEFT_MIN} minutes left`} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="footnote" color="textMuted" tabular>
              Started {formatTime(startedAt)}
            </Text>
            <Text variant="footnote" color="textMuted" tabular>
              Back by {formatTime(backAt)}
            </Text>
          </View>
          <Text variant="footnote" color="textMuted">
            Booking, adding money and opening new accounts are paused. Nothing you’ve booked is affected.
          </Text>
        </View>
      </Card>
    </SystemStateLayout>
  );
}
