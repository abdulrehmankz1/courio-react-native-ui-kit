import { router } from 'expo-router';
import { Package, PenLine, Receipt } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, IconLabel, Screen, SectionLabel, Text, toast, useTheme } from '@/design-system';
import { Offline } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { delay } from '@/services';

const stillWorks = [
  { id: 'orders', icon: Package, text: 'View your saved orders' },
  { id: 'receipts', icon: Receipt, text: 'Open downloaded receipts' },
  { id: 'drafts', icon: PenLine, text: 'Keep editing a parcel draft' },
] as const;

export function OfflineScreen() {
  const { colors, spacing, radius, illustration } = useTheme();
  const [checking, setChecking] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const retry = async () => {
    setChecking(true);
    await delay(900);
    setChecking(false);
    if (attempts === 0) {
      setAttempts(1);
      toast.warning('Still offline', 'Check Wi-Fi or mobile data and try again.');
      return;
    }
    toast.success('Back online');
    router.replace('/home');
  };

  return (
    <Screen
      header={{ back: true }}
      gap="xl"
      footer={
        <>
          <Button label={checking ? 'Checking connection' : 'Try again'} onPress={retry} loading={checking} />
          <Button label="Open saved orders" variant="ghost" onPress={() => router.push('/orders')} />
        </>
      }
    >
      <StaggerItem index={0} style={{ gap: spacing.md, paddingTop: spacing.lg }}>
        <View style={{ alignItems: 'center' }}>
          <Offline palette={illustration} height={200} />
        </View>
        <Text variant="title1">
          You’re offline
        </Text>
        <Text variant="body" color="textMuted">
          We can’t reach Courio right now. Active deliveries keep moving, and we’ll sync as soon as you’re back online.
        </Text>
      </StaggerItem>
      <StaggerItem index={1} style={{ gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
        <SectionLabel>Still available</SectionLabel>
        {stillWorks.map((s) => (
          <IconLabel key={s.id} icon={s.icon} iconColor="primary" label={s.text} variant="callout" gap="md" fill />
        ))}
      </StaggerItem>
    </Screen>
  );
}
