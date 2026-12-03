import { router, useLocalSearchParams } from 'expo-router';
import { CircleCheck } from 'lucide-react-native';
import { View } from 'react-native';

import { Button, Card, EmptyState, IconLabel, Screen, Text, useTheme } from '@/design-system';
import { NotFound404, serviceIcons } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { computeQuote, formatMoney, moneyCopy } from '@/services';
import { useCurrency, useSendDraftStore } from '@/store';

import { isServiceType, SERVICE_CONTENT } from './service-content';

export function ServiceDetailScreen() {
  const { colors, spacing, illustration } = useTheme();
  const { type } = useLocalSearchParams<{ type: string }>();
  const currency = useCurrency();

  if (!isServiceType(type)) {
    return (
      <Screen header={{ title: 'Service', back: true }}>
        <EmptyState illustration={<NotFound404 width={220} palette={illustration} />} title="This service is not available" message="It may have moved. Pick another service from the home screen." action={{ label: 'Back to home', onPress: () => router.replace('/home') }} />
      </Screen>
    );
  }

  const c = SERVICE_CONTENT[type];
  const Art = serviceIcons[c.art];
  const from = computeQuote({ distanceKm: c.sampleKm, weightKg: c.sampleKg, vehicle: c.vehicle, currency }).total;
  const book = () => {
    useSendDraftStore.getState().setService(type);
    router.push({ pathname: '/send', params: { service: type } });
  };

  return (
    <Screen
      header={{ back: true, variant: 'transparent' }}
      background="peach"
      footer={
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button label="Get a quote" variant="outline" fullWidth={false} style={{ flex: 1 }} onPress={() => router.push('/quote')} />
          <Button label={c.cta} fullWidth={false} style={{ flex: 1.4 }} onPress={book} />
        </View>
      }
    >
      <StaggerItem index={0} preset="zoom" style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
        <Art size={168} palette={illustration} />
      </StaggerItem>
      <StaggerItem index={1} style={{ gap: spacing.sm }}>
        <Text variant="largeTitle">{c.title}</Text>
        <Text variant="body" color="textMuted">
          {c.tagline}
        </Text>
        <Text variant="headline" color="primary">
          From {formatMoney(from)} for {c.sampleKm} km
        </Text>
      </StaggerItem>

      <StaggerItem index={2}>
        <Card padding="lg">
          <View style={{ gap: spacing.lg }}>
            {c.highlights.map((h) => (
              <IconLabel
                key={h.title}
                icon={CircleCheck}
                iconColor="success"
                variant="bodyStrong"
                align="start"
                gap="md"
                fill
                label={
                  <View style={{ gap: 2 }}>
                    <Text variant="bodyStrong">{h.title}</Text>
                    <Text variant="subhead" color="textMuted">
                      {moneyCopy(h.body, currency)}
                    </Text>
                  </View>
                }
              />
            ))}
          </View>
        </Card>
      </StaggerItem>

      <StaggerItem index={3} style={{ gap: spacing.md }}>
        <Text variant="title3">How it works</Text>
        {c.steps.map((s, i) => (
          <View key={s} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: colors.primaryStrong, alignItems: 'center', justifyContent: 'center' }}>
              <Text variant="callout" weight="bold" color="primary" tabular>
                {i + 1}
              </Text>
            </View>
            <Text variant="body" style={{ flex: 1 }}>
              {s}
            </Text>
          </View>
        ))}
        {type === 'truck' ? <Button label="Moving home? Book a crew" variant="ghost" onPress={() => router.push('/services/moving')} /> : null}
      </StaggerItem>
    </Screen>
  );
}
