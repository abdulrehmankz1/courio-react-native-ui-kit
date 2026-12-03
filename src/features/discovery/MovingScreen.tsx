import { router } from 'expo-router';
import { Building2, Minus, Plus, TicketPercent } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { PriceBreakdown } from '@/components';
import { AnimatedNumber, Button, Card, IconButton, Row, Screen, SegmentedControl, Text, useTheme } from '@/design-system';
import { DateStrip, OptionToggle, upcomingDayIsos } from '@/features/send';
import { ServiceTruck } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { amountProps, atLocal, formatDate, formatNumber } from '@/services';
import { useMoney, useSendDraftStore } from '@/store';

import { HELPER_RATE, HOME_SIZES, MOVE_PROMO_CAP, movingEstimate, STAIRS_FEE, type HomeSize } from './moving-logic';

const DAYS = upcomingDayIsos(10).slice(1);

export function MovingScreen() {
  const { spacing, illustration } = useTheme();
  const [size, setSize] = useState<HomeSize>('one');
  const [helpers, setHelpers] = useState(2);
  const [elevatorPickup, setElevatorPickup] = useState(true);
  const [elevatorDrop, setElevatorDrop] = useState(false);
  const [promo, setPromo] = useState(true);
  const [day, setDay] = useState(DAYS[2]);
  const money = useMoney();
  const usd = (amount: number) => money.format(money.fromUsd(amount), { decimals: false });
  const estimate = movingEstimate({ size, helpers, elevatorPickup, elevatorDrop, coupon: promo ? 'MOVE25' : undefined, currency: money.currency });
  const home = HOME_SIZES.find((h) => h.value === size) ?? HOME_SIZES[0];

  const book = () => {
    const s = useSendDraftStore.getState();
    s.setService('moving');
    s.setVehicle(`veh_${estimate.vehicle}`);
    s.setPackage({ size: 'XL', weightKg: 120, description: `${home.label} move, ${helpers} helpers`, fragile: false });
    s.setSchedule({ mode: 'later', at: atLocal(day, 8 * 60) });
    s.setExtras({ coupon: promo ? 'MOVE25' : undefined });
    router.push('/send');
  };

  return (
    <Screen
      header={{ title: 'Moving', back: true }}
      footer={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
          <View style={{ flex: 1 }}>
            <Text variant="footnote" color="textMuted">
              Estimated total
            </Text>
            <AnimatedNumber value={estimate.total.amount} from={estimate.total.amount} {...amountProps(estimate.total.currency)} variant="title2" duration={520} />
          </View>
          <Button label="Choose addresses" onPress={book} fullWidth={false} style={{ flex: 1.3 }} />
        </View>
      }
    >
      <StaggerItem index={0}>
        <Card variant="filled" padding="xl" radius="xl">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
            <View style={{ flex: 1, gap: spacing.xs }}>
              <Text variant="title2">Your whole home, one booking</Text>
              <Text variant="subhead" color="textMuted">
                We size the truck to your rooms and send a crew that wraps, carries and loads.
              </Text>
            </View>
            <ServiceTruck size={96} palette={illustration} />
          </View>
        </Card>
      </StaggerItem>

      <StaggerItem index={1} style={{ gap: spacing.md }}>
        <Text variant="title3">How big is the home?</Text>
        <SegmentedControl accessibilityLabel="Home size" options={HOME_SIZES.map((h) => ({ value: h.value, label: h.short }))} value={size} onChange={setSize} />
        <Text variant="footnote" color="textMuted">
          About {formatNumber(home.kg)} kg · {home.hours} hours · we send a {home.vehicle}.
        </Text>
      </StaggerItem>

      <StaggerItem index={2}>
        <Card padding="lg">
          <Row gap="md">
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">Helpers</Text>
              <Text variant="footnote" color="textMuted">
                {`${usd(HELPER_RATE)} per helper per hour`}
              </Text>
            </View>
            <IconButton icon={Minus} label="Fewer helpers" variant="tonal" disabled={helpers <= 0} onPress={() => setHelpers((h) => h - 1)} />
            <Text variant="title2" tabular style={{ minWidth: 28, textAlign: 'center' }} accessibilityLiveRegion="polite">
              {helpers}
            </Text>
            <IconButton icon={Plus} label="More helpers" variant="tonal" disabled={helpers >= 4} onPress={() => setHelpers((h) => h + 1)} />
          </Row>
        </Card>
      </StaggerItem>

      <StaggerItem index={3} style={{ gap: spacing.md }}>
        <OptionToggle icon={Building2} title="Elevator at pickup" description={`No elevator adds a ${usd(STAIRS_FEE)} stairs carry.`} value={elevatorPickup} onChange={setElevatorPickup} />
        <OptionToggle icon={Building2} title="Elevator at drop-off" description={`No elevator adds a ${usd(STAIRS_FEE)} stairs carry.`} value={elevatorDrop} onChange={setElevatorDrop} />
      </StaggerItem>

      <StaggerItem index={4} style={{ gap: spacing.md }}>
        <Text variant="title3">Pick a date</Text>
        <DateStrip days={DAYS} value={day} onChange={setDay} />
        <Text variant="footnote" color="textMuted">
          {formatDate(day, { weekday: true })}, crew arrives between 8:00 and 9:00 AM.
        </Text>
      </StaggerItem>

      <OptionToggle icon={TicketPercent} title="Apply MOVE25" description={`25% off truck and moving bookings, up to ${usd(MOVE_PROMO_CAP)}.`} value={promo} onChange={setPromo} />
      <PriceBreakdown lines={estimate.lines} total={estimate.total} caption="Estimate, final price after the move" hideTotal />
    </Screen>
  );
}
