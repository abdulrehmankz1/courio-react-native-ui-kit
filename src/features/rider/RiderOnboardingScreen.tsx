import { router } from 'expo-router';
import { Clock, HandCoins, ShieldCheck, Zap } from 'lucide-react-native';
import { View } from 'react-native';

import { Button, Card, goBack, IconLabel, Screen, Tag, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { useRoleStore } from '@/store';

import { OnboardingHero } from './components/OnboardingHero';

const BENEFITS = [
  { icon: HandCoins, title: 'Keep every tip', text: 'Tips go straight to you, with nothing taken out.' },
  { icon: Zap, title: 'Cash out when you need to', text: 'Instant payouts to your debit card, or free weekly deposits.' },
  { icon: ShieldCheck, title: 'Covered on every trip', text: 'Accident and cargo cover is included while you deliver.' },
] as const;

const NEEDS = ['Photo ID or passport', "Driver's license", 'Vehicle registration', 'Insurance certificate'] as const;

export function RiderOnboardingScreen() {
  const { spacing } = useTheme();
  const setRole = useRoleStore((s) => s.setRole);

  const start = () => {
    setRole('rider');
    router.push('/rider/documents');
  };

  return (
    <Screen
      header={{ title: 'Become a rider', back: true }}
      background="peach"
      gap="xl"
      footer={
        <>
          <Button label="Start application" onPress={start} />
          <Button label="Maybe later" variant="ghost" size="md" onPress={goBack} />
        </>
      }
    >
      <OnboardingHero />
      <StaggerItem index={0} style={{ gap: spacing.sm }}>
        <Tag label="Approval takes about 24 hours" tone="primary" icon={Clock} />
        <Text variant="largeTitle">Deliver on your own schedule</Text>
        <Text variant="body" color="textMuted">
          Pick your hours, choose your zones and get paid for every drop.
        </Text>
      </StaggerItem>
      <Card variant="elevated" style={{ gap: spacing.lg }}>
        {BENEFITS.map((b, i) => (
          <StaggerItem key={b.title} index={i + 1}>
            <IconLabel
              icon={b.icon}
              iconColor="primary"
              variant="headline"
              align="start"
              gap="md"
              fill
              label={
                <View style={{ gap: spacing.xxs }}>
                  <Text variant="headline">{b.title}</Text>
                  <Text variant="subhead" color="textMuted">
                    {b.text}
                  </Text>
                </View>
              }
            />
          </StaggerItem>
        ))}
      </Card>
      <StaggerItem index={4} style={{ gap: spacing.md }}>
        <Text variant="title3">What you will need</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {NEEDS.map((n) => (
            <Tag key={n} label={n} tone="neutral" />
          ))}
        </View>
      </StaggerItem>
    </Screen>
  );
}
