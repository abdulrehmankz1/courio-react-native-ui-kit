import { router } from 'expo-router';
import { ShieldCheck, X, Zap } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { PriceBreakdown, RangeSlider } from '@/components';
import { AnimatedNumber, Button, Card, goBack, IconButton, Screen, SegmentedControl, Text, useTheme } from '@/design-system';
import { OptionToggle } from '@/features/send';
import { amountProps, computeQuote, formatDuration, formatWeight, PROTECTION, type VehicleType } from '@/services';
import { useMoney, useSendDraftStore } from '@/store';

// Slider range follows what each vehicle can carry (truck capped for a usable slider).
const MAX_KG: Record<VehicleType, number> = { bike: 10, car: 40, van: 60, truck: 60 };

const km = (v: number) => `${v} km`;

export function QuoteScreen() {
  const { spacing } = useTheme();
  const [distance, setDistance] = useState(6);
  const [weight, setWeight] = useState(2);
  const [vehicle, setVehicle] = useState<VehicleType>('bike');
  const [insurance, setInsurance] = useState(false);
  const [express, setExpress] = useState(false);
  const money = useMoney();
  const q = computeQuote({ distanceKm: distance, weightKg: weight, vehicle, insurance, express, currency: money.currency });
  const maxKg = MAX_KG[vehicle];

  const book = () => {
    const s = useSendDraftStore.getState();
    s.setVehicle(`veh_${vehicle}`);
    s.setPackage({ weightKg: weight, size: weight > 30 ? 'XL' : weight > 12 ? 'L' : weight > 5 ? 'M' : 'S' });
    s.setExtras({ insurance, express });
    router.replace('/send');
  };

  return (
    <Screen
      header={{ title: 'Price calculator', back: false, right: <IconButton icon={X} label="Close" onPress={goBack} /> }}
      footer={<Button label="Book at this price" onPress={book} />}
    >
      <Card variant="peach" padding="xl" radius="xl">
        <View style={{ alignItems: 'center', gap: spacing.xs }} accessibilityLiveRegion="polite">
          <Text variant="footnote" color="textMuted">
            Estimated price
          </Text>
          <AnimatedNumber value={q.total.amount} {...amountProps(q.total.currency)} variant="display" duration={600} />
          <Text variant="subhead" color="textMuted">
            Arrives in about {formatDuration(q.etaMin)} · up to {maxKg} kg by {vehicle}
          </Text>
        </View>
      </Card>

      <SegmentedControl
        accessibilityLabel="Vehicle"
        options={[
          { value: 'bike', label: 'Bike' },
          { value: 'car', label: 'Car' },
          { value: 'van', label: 'Van' },
          { value: 'truck', label: 'Truck' },
        ]}
        value={vehicle}
        onChange={(v) => {
          setVehicle(v);
          setWeight((w) => Math.min(w, MAX_KG[v]));
        }}
      />

      <Card padding="lg">
        <View style={{ gap: spacing.lg }}>
          <View style={{ gap: spacing.xs }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text variant="bodyStrong">Distance</Text>
              <Text variant="bodyStrong" color="primary" tabular>
                {km(distance)}
              </Text>
            </View>
            <RangeSlider label="Distance" value={distance} onChange={setDistance} min={1} max={60} step={1} format={km} marks={[1, 30, 60]} />
          </View>
          <View style={{ gap: spacing.xs }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text variant="bodyStrong">Weight</Text>
              <Text variant="bodyStrong" color="primary" tabular>
                {formatWeight(weight)}
              </Text>
            </View>
            <RangeSlider label="Weight" value={weight} onChange={setWeight} min={0.5} max={maxKg} step={0.5} format={formatWeight} marks={[0.5, maxKg / 2, maxKg]} />
          </View>
        </View>
      </Card>

      <OptionToggle icon={ShieldCheck} title="Parcel protection" description={`Covers loss or damage up to ${money.format(money.fromUsd(PROTECTION.coverUsd), { decimals: false })}.`} value={insurance} onChange={setInsurance} />
      <OptionToggle icon={Zap} title="Priority courier" description="Nearest courier assigned first." value={express} onChange={setExpress} />
      <PriceBreakdown lines={q.lines} total={q.total} hideTotal />
    </Screen>
  );
}
