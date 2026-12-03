import { CalendarSync, CalendarX2 } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { ErrorText } from '@/accessibility';
import { WheelPicker } from '@/components';
import { Button, Card, goBack, IconLabel, PressableScale, Screen, SegmentedControl, Text, toast, useTheme } from '@/design-system';
import { type Address, formatClockMinutes, formatDate, formatMoney, getAddresses, useService } from '@/services';
import { useCurrency } from '@/store';

import { AddressPickerSheet } from './components/AddressPickerSheet';
import { DateStrip } from './components/DateStrip';
import { OptionToggle } from './components/OptionToggle';
import { RouteFields } from './components/RouteFields';
import { deliveriesPerMonth, describeRecurring, draftQuote, recurringRouteDefaults, timeSlots, upcomingDayIsos, validateRoute, WEEKDAYS, type RecurringFrequency, type Weekday } from './send-logic';
import { useDraft } from './use-draft-quote';

const SLOTS = timeSlots(7 * 60, 20 * 60, 30);
const STARTS = upcomingDayIsos(14).slice(1);

export function RecurringScreen() {
  const { colors, spacing, radius } = useTheme();
  const draft = useDraft();
  const currency = useCurrency();
  const addresses = useService(getAddresses, []);
  const defaults = recurringRouteDefaults(addresses.data ?? []);
  // Own route state: the shared send draft belongs to the last booking, not to this schedule.
  const [route, setRoute] = useState<{ pickup?: Address | null; drop: Address | null }>({ drop: null });
  const pickup = route.pickup === undefined ? defaults.pickup : route.pickup;
  const drop = route.drop;
  const setPickup = (a: Address) => setRoute((r) => ({ ...r, pickup: a }));
  const setDrop = (a: Address) => setRoute((r) => ({ ...r, drop: a }));
  const swapPoints = () => setRoute({ pickup: drop, drop: pickup });
  const quote = useMemo(() => (pickup && drop ? draftQuote({ ...draft, pickup, drop, stops: [] }, currency) : null), [draft, pickup, drop, currency]);
  const [frequency, setFrequency] = useState<RecurringFrequency>('weekly');
  const [days, setDays] = useState<Weekday[]>(['Tue', 'Thu']);
  const [minutes, setMinutes] = useState(9 * 60);
  const [start, setStart] = useState(STARTS[0]);
  const [skipHolidays, setSkipHolidays] = useState(true);
  const [picking, setPicking] = useState<'pickup' | 'drop' | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const routeError = validateRoute({ pickup, drop });
  const daysError = days.length ? null : 'Pick at least one day';
  const monthly = deliveriesPerMonth(frequency, frequency === 'monthly' ? 1 : days.length);
  const summary = describeRecurring({ frequency, days, minutes, startLabel: formatDate(start, { weekday: true }) });

  const toggleDay = (d: Weekday) => {
    if (frequency === 'monthly') return setDays([d]);
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));
  };

  const save = () => {
    setSubmitted(true);
    if (routeError || daysError) return;
    toast.success('Recurring delivery saved', summary);
    goBack();
  };

  return (
    <Screen
      header={{ title: 'Recurring delivery', back: true }}
      footer={<Button label="Save schedule" leftIcon={CalendarSync} onPress={save} />}
      overlay={
        <AddressPickerSheet
          visible={picking !== null}
          title={picking === 'pickup' ? 'Pickup from' : 'Deliver to'}
          selectedId={(picking === 'pickup' ? pickup : drop)?.id}
          onClose={() => setPicking(null)}
          onSelect={(a) => (picking === 'pickup' ? setPickup(a) : setDrop(a))}
        />
      }
    >
      <RouteFields pickup={pickup} drop={drop} onPickPickup={() => setPicking('pickup')} onPickDrop={() => setPicking('drop')} onSwap={swapPoints} error={submitted && routeError ? (pickup ? 'drop' : 'pickup') : null} />

      <View style={{ gap: spacing.md }}>
        <Text variant="title3">Repeats</Text>
        <SegmentedControl
          accessibilityLabel="How often"
          options={[
            { value: 'weekly', label: 'Weekly' },
            { value: 'biweekly', label: 'Every 2 weeks' },
            { value: 'monthly', label: 'Monthly' },
          ]}
          value={frequency}
          onChange={(f) => {
            setFrequency(f);
            if (f === 'monthly') setDays((cur) => cur.slice(0, 1));
          }}
        />
        <View accessibilityRole={frequency === 'monthly' ? 'radiogroup' : undefined} style={{ flexDirection: 'row', gap: spacing.xs }}>
          {WEEKDAYS.map((d) => {
            const on = days.includes(d);
            return (
              <PressableScale
                key={d}
                radius={radius.pill}
                onPress={() => toggleDay(d)}
                haptic="selection"
                accessibilityRole={frequency === 'monthly' ? 'radio' : 'checkbox'}
                accessibilityState={frequency === 'monthly' ? { selected: on } : { checked: on }}
                accessibilityLabel={d}
                style={{ flex: 1 }}
                contentStyle={{ aspectRatio: 1, maxHeight: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.primaryFill : colors.surface, borderWidth: 1, borderColor: on ? colors.primaryFill : colors.line }}
              >
                <Text variant="footnote" weight="bold" color={on ? 'onPrimary' : 'text'} maxFontSizeMultiplier={1.3}>
                  {d.slice(0, 2)}
                </Text>
              </PressableScale>
            );
          })}
        </View>
        {submitted && daysError ? (
          <ErrorText field="Days">{daysError}</ErrorText>
        ) : null}
      </View>

      <View style={{ gap: spacing.md }}>
        <Text variant="title3">Pickup time</Text>
        <Card padding="sm">
          <WheelPicker label="Pickup time" visible={3} options={SLOTS.map((m) => ({ value: m, label: formatClockMinutes(m) }))} value={minutes} onChange={setMinutes} />
        </Card>
      </View>

      <View style={{ gap: spacing.md }}>
        <Text variant="title3">First pickup</Text>
        <DateStrip days={STARTS} value={start} onChange={setStart} />
      </View>

      <OptionToggle icon={CalendarX2} title="Skip public holidays" description="We move the pickup to the next working day." value={skipHolidays} onChange={setSkipHolidays} />

      <Card variant="peach" padding="lg">
        <IconLabel
          icon={CalendarSync}
          iconColor="primary"
          variant="bodyStrong"
          gap="md"
          align="start"
          fill
          label={
            <View style={{ gap: spacing.xs }}>
              <Text variant="bodyStrong">{summary}</Text>
              <Text variant="footnote" color="textMuted">
                About {monthly} pickups a month{quote ? ` · ${formatMoney(quote.total)} each, charged after every delivery.` : '. Choose a drop-off to see the price.'}
              </Text>
            </View>
          }
        />
      </Card>
    </Screen>
  );
}
