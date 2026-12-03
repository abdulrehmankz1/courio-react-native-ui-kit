import { router } from 'expo-router';
import { FileText, ShieldAlert } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncView, RangeSlider, SectionHeader } from '@/components';
import { AnimatedNumber, Button, Card, Chip, HScroll, IconLabel, ListGroup, ListRow, Screen, SegmentedControl, Skeleton, Text, useTheme } from '@/design-system';
import { ServiceInternational } from '@/illustrations';
import { amountProps, computeQuote, formatWeight, getCountries, useService } from '@/services';
import { useCurrency, useSendDraftStore } from '@/store';


type Speed = 'express' | 'economy';

// Same HScroll and pill height as the md Chip row it stands in for.
function CountryChipsSkeleton() {
  const { layout: touch } = useTheme();
  return (
    <HScroll scrollEnabled={false} accessibilityLabel="Loading destinations">
      {[112, 96, 128, 104].map((w, i) => (
        <Skeleton key={i} width={w} height={touch.minTouch - 4} radius="pill" />
      ))}
    </HScroll>
  );
}

export function InternationalScreen() {
  const { spacing, illustration } = useTheme();
  const countries = useService(async () => (await getCountries()).filter((c) => c.code !== 'US'), []);
  const [country, setCountry] = useState('GB');
  const [weight, setWeight] = useState(2);
  const [speed, setSpeed] = useState<Speed>('express');
  const currency = useCurrency();
  const total = computeQuote({ distanceKm: 40, weightKg: weight, vehicle: 'van', international: true, express: speed === 'express', currency }).total;
  const picked = countries.data?.find((c) => c.code === country);

  const start = () => {
    const s = useSendDraftStore.getState();
    s.setService('international');
    s.setPackage({ weightKg: weight, size: weight > 12 ? 'L' : weight > 5 ? 'M' : 'S' });
    s.setExtras({ express: speed === 'express' });
    router.push('/send');
  };

  return (
    <Screen header={{ title: 'International', back: true }} footer={<Button label={picked ? `Ship to ${picked.name}` : 'Start shipment'} onPress={start} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Text variant="title1">Closer to people abroad</Text>
          <Text variant="subhead" color="textMuted">
            Door to door in 40+ countries. Customs forms are filled in the app.
          </Text>
        </View>
        <ServiceInternational size={92} palette={illustration} />
      </View>

      <View style={{ gap: spacing.md }}>
        <SectionHeader title="Destination" />
        <AsyncView state={countries} skeleton={<CountryChipsSkeleton />}>
          {(list) => (
            <HScroll>
              {list.map((c) => (
                <Chip key={c.code} label={c.name} selected={country === c.code} onPress={() => setCountry(c.code)} />
              ))}
            </HScroll>
          )}
        </AsyncView>
      </View>

      <Card padding="lg">
        <View style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyStrong">Weight</Text>
            <Text variant="headline" color="primary" tabular>
              {formatWeight(weight)}
            </Text>
          </View>
          <RangeSlider label="Parcel weight" value={weight} onChange={setWeight} min={0.5} max={30} step={0.5} format={formatWeight} marks={[0.5, 15, 30]} />
        </View>
      </Card>

      <SegmentedControl
        accessibilityLabel="Delivery speed"
        options={[
          { value: 'express', label: 'Express · 3–5 days' },
          { value: 'economy', label: 'Economy · 7–10 days' },
        ]}
        value={speed}
        onChange={setSpeed}
      />

      <Card variant="peach" padding="xl" radius="xl">
        <Text variant="footnote" color="textMuted">
          Estimated to {picked?.name ?? 'destination'}
        </Text>
        <AnimatedNumber value={total.amount} {...amountProps(total.currency)} variant="display" />
        <Text variant="footnote" color="textMuted">
          Duties are charged separately and depend on the declared value.
        </Text>
      </Card>

      <ListGroup title="Before you ship">
        <ListRow icon={FileText} title="Customs declaration" subtitle="List each item and its value. It takes about 2 minutes." onPress={() => router.push('/send/customs')} />
        <ListRow icon={ShieldAlert} title="What you cannot send" subtitle="Batteries, liquids over 100 ml, medicines" onPress={() => router.push('/help')} />
      </ListGroup>
      <IconLabel icon={ShieldAlert} variant="caption" color="textSubtle" align="start" label={`Prices shown in ${total.currency}. Local taxes in ${picked?.name ?? 'the destination'} are paid in ${picked?.currency ?? 'local currency'}.`} />
    </Screen>
  );
}
