import { router } from 'expo-router';
import { CalendarClock, Zap } from 'lucide-react-native';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { WheelPicker } from '@/components';
import { Card, Chip, Icon, IconLabel, Row, SectionLabel, SegmentedControl, Text, useTheme } from '@/design-system';
import { useEntering, useExiting } from '@/motion';
import { atLocal, formatClockMinutes, formatDate, formatDuration, formatTime, localDateKey, localMinutes, MINUTE_MS, nowIso } from '@/services';
import { useSendDraftStore } from '@/store';

import { DateStrip } from './components/DateStrip';
import { SendStepScreen } from './components/SendStepScreen';
import { firstSlotAfter, timeSlots, upcomingDayIsos } from './send-logic';
import { useDraftQuote } from './use-draft-quote';

const SLOTS = timeSlots();
const PICKUP_LEAD_MIN = 12;

// Built from the live clock on each visit, so "Today" never points at a day that has passed.
const quickSlots = (now: string, days: readonly string[]) => [
  ...SLOTS.filter((m) => m >= firstSlotAfter(now, SLOTS) + 120)
    .filter((_, i) => i % 4 === 0)
    .slice(0, 2)
    .map((m) => ({ label: `Today ${formatClockMinutes(m)}`, at: atLocal(days[0], m) })),
  { label: `Tomorrow ${formatClockMinutes(9 * 60)}`, at: atLocal(days[1], 9 * 60) },
];

export function SendScheduleScreen() {
  const { colors, spacing } = useTheme();
  const entering = useEntering();
  const exiting = useExiting();
  const schedule = useSendDraftStore((s) => s.schedule);
  const setSchedule = useSendDraftStore((s) => s.setSchedule);
  const quote = useDraftQuote();
  const now = nowIso();
  const today = localDateKey(now);
  const days = upcomingDayIsos(7, now);
  const at = schedule.at ?? atLocal(days[0], firstSlotAfter(now, SLOTS));
  const isToday = localDateKey(at) === today;
  const firstToday = firstSlotAfter(now, SLOTS);
  const slots = isToday ? SLOTS.filter((s) => s >= firstToday) : SLOTS;
  const minutes = slots.includes(localMinutes(at)) ? localMinutes(at) : slots[0];
  const pickupNow = new Date(Date.parse(now) + PICKUP_LEAD_MIN * MINUTE_MS).toISOString();

  const pickDay = (day: string) => {
    const sameDay = localDateKey(day) === today;
    const first = firstToday;
    setSchedule({ mode: 'later', at: atLocal(day, sameDay ? Math.max(minutes, first) : minutes) });
  };

  return (
    <SendStepScreen step={3} title="When should we pick up?" cta="Add recipient" onNext={() => router.push('/send/recipient')}>
      <SegmentedControl
        accessibilityLabel="Pickup time"
        options={[
          { value: 'now', label: 'As soon as possible' },
          { value: 'later', label: 'Schedule' },
        ]}
        value={schedule.mode}
        onChange={(mode) => setSchedule(mode === 'now' ? { mode } : { mode, at })}
      />

      {schedule.mode === 'now' ? (
        <Animated.View key="now" entering={entering(0)} exiting={exiting}>
          <Card variant="peach" padding="xl" radius="xl">
            <IconLabel
              gap="lg"
              fill
              leading={
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon icon={Zap} size="xl" color="primary" />
                </View>
              }
              label={
                <View style={{ gap: spacing.xs }}>
                  <Text variant="title3">Pickup around {formatTime(pickupNow)}</Text>
                  <Text variant="subhead" color="textMuted">
                    A courier is usually assigned in under {PICKUP_LEAD_MIN} min. Delivery takes about {formatDuration(quote.etaMin)}.
                  </Text>
                </View>
              }
            />
          </Card>
          <View style={{ gap: spacing.sm, marginTop: spacing.xl }}>
            <SectionLabel>Or pick a later window</SectionLabel>
            <Row gap="sm" wrap>
              {quickSlots(now, days).map((slot) => (
                <Chip key={slot.label} label={slot.label} size="sm" icon={CalendarClock} onPress={() => setSchedule({ mode: 'later', at: slot.at })} />
              ))}
            </Row>
          </View>
        </Animated.View>
      ) : (
        <Animated.View key="later" entering={entering(0)} exiting={exiting} style={{ gap: spacing.xl }}>
          <View style={{ gap: spacing.sm }}>
            <SectionLabel>Day</SectionLabel>
            <DateStrip days={days} value={at} onChange={pickDay} />
          </View>
          <View style={{ gap: spacing.sm }}>
            <SectionLabel>Pickup window starts</SectionLabel>
            <Card padding="sm">
              <WheelPicker
                label="Pickup time"
                options={slots.map((m) => ({ value: m, label: formatClockMinutes(m) }))}
                value={minutes}
                onChange={(m) => setSchedule({ mode: 'later', at: atLocal(at, m) })}
              />
            </Card>
          </View>
          <IconLabel icon={CalendarClock} iconColor="primary" variant="subhead" color="textMuted" align="start" label={`Courier arrives ${formatDate(at, { weekday: true })} between ${formatClockMinutes(minutes)} and ${formatClockMinutes(minutes + 30)}.`} />
        </Animated.View>
      )}
    </SendStepScreen>
  );
}
