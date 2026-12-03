import { router } from 'expo-router';
import { CalendarX, CalendarMinus } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncScreen } from '@/components';
import { ActionSheet, Button, ButtonSkeleton, Card, Dialog, EmptyState, Screen, SkeletonLine, Text, toast, useTheme } from '@/design-system';
import { StaggerItem, useNow } from '@/motion';
import { formatMoney, getShiftWeek, useService, type Shift } from '@/services';

import { DayStrip, DayStripSkeleton } from './components/DayStrip';
import { ShiftSlot, ShiftSlotSkeleton } from './components/ShiftSlot';
import { useShiftPlanner } from './hooks/use-shift-planner';
import { buildShiftWeek, formatSlot } from './logic';

const header = { title: 'Shifts', subtitle: 'Book ahead to unlock peak-hour bonuses', back: true } as const;

// Mirrors ShiftsBody: week summary card, day strip and the day's slots.
function ShiftsSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }}>
      <Card variant="peach" style={{ gap: spacing.xs }}>
        <SkeletonLine variant="overline" width={80} />
        <SkeletonLine variant="title2" width="70%" />
        <SkeletonLine variant="subhead" width="85%" />
      </Card>
      <DayStripSkeleton />
      <View style={{ gap: spacing.md }}>
        {[0, 1, 2].map((i) => (
          <ShiftSlotSkeleton key={i} />
        ))}
      </View>
    </View>
  );
}

function ShiftsBody({ shifts }: { shifts: Shift[] }) {
  const { spacing } = useTheme();
  const week = buildShiftWeek(shifts);
  const [dayKey, setDayKey] = useState(() => (week.find((d) => d.isToday) ?? week[0]).key);
  const planner = useShiftPlanner(shifts, useNow(30_000));
  const [menu, setMenu] = useState<Shift>();
  const [cancelling, setCancelling] = useState<Shift>();
  const currency = shifts.find((s) => s.bonus)?.bonus?.currency ?? 'USD';
  const bonus = { amount: planner.selectedBonus, currency };
  const day = week.find((d) => d.key === dayKey) ?? week[0];

  const press = (shift: Shift) => {
    const state = planner.stateOf(shift);
    if (state === 'booked') setMenu(shift);
    else if (state === 'full') toast.show({ title: "You're on the waitlist", message: "We'll notify you if a spot opens.", tone: 'info' });
    else planner.toggle(shift);
  };

  const cancelShift = () => {
    if (cancelling) {
      planner.cancel(cancelling);
      toast.show({ title: 'Shift cancelled', message: `${formatSlot(cancelling)} in ${cancelling.zone} is open to other couriers.`, tone: 'info' });
    }
    setCancelling(undefined);
  };

  const confirm = () => {
    const count = planner.selectedCount;
    planner.book();
    toast.success(count === 1 ? 'Shift booked' : `${count} shifts booked`, "We'll remind you before each one starts.");
  };

  return (
    <Screen
      header={header}
      gap="xl"
      footer={
        <Button
          label={planner.selectedCount ? `Book ${planner.selectedCount} ${planner.selectedCount === 1 ? 'shift' : 'shifts'}${planner.selectedBonus > 0 ? ` · +${formatMoney(bonus, { decimals: false })}` : ''}` : 'Select shifts to book'}
          disabled={planner.selectedCount === 0}
          onPress={confirm}
        />
      }
    >
      <StaggerItem index={0}>
        <Card variant="peach" style={{ gap: spacing.xs }}>
          <Text variant="overline" color="primary" uppercase>
            This week
          </Text>
          <Text variant="title2" tabular>
            {`${planner.bookedHours + planner.selectedHours} hours scheduled`}
          </Text>
          <Text variant="subhead" color="textMuted">
            {planner.selectedBonus > 0 ? `Selected shifts add up to ${formatMoney(bonus)} in bonuses` : 'Pick open slots to add them to your week'}
          </Text>
        </Card>
      </StaggerItem>
      <StaggerItem index={1}>
        <DayStrip days={week} selectedKey={day.key} onSelect={setDayKey} />
      </StaggerItem>
      <View style={{ gap: spacing.md }}>
        {day.shifts.length === 0 ? (
          <EmptyState compact icon={CalendarX} title="No shifts this day" message="New slots open every Sunday evening." action={{ label: 'See demand zones', onPress: () => router.push('/rider/zones') }} />
        ) : (
          day.shifts.map((shift, i) => (
            <StaggerItem key={`${day.key}-${shift.id}`} index={i}>
              <ShiftSlot
                shift={shift}
                state={planner.stateOf(shift)}
                onPress={() => press(shift)}
              />
            </StaggerItem>
          ))
        )}
      </View>
      <ActionSheet
        visible={!!menu}
        onClose={() => setMenu(undefined)}
        title={menu ? `${formatSlot(menu)} · ${menu.zone}` : undefined}
        message={menu && !planner.canCancel(menu) ? 'This shift has already started, so it can no longer be cancelled.' : 'Booked. We will remind you before it starts.'}
        options={[
          {
            label: 'Cancel shift',
            icon: CalendarMinus,
            destructive: true,
            disabled: !menu || !planner.canCancel(menu),
            onPress: () => setCancelling(menu),
          },
        ]}
      />
      <Dialog
        visible={!!cancelling}
        onClose={() => setCancelling(undefined)}
        tone="danger"
        icon={CalendarMinus}
        title="Cancel this shift?"
        message={cancelling ? `${formatSlot(cancelling)} in ${cancelling.zone}${cancelling.bonus ? '. You will lose its bonus.' : '.'}` : undefined}
        actions={[
          { label: 'Keep shift', tone: 'cancel' },
          { label: 'Cancel shift', tone: 'danger', onPress: cancelShift },
        ]}
      />
    </Screen>
  );
}

export function RiderShiftsScreen() {
  const state = useService(getShiftWeek, []);
  return (
    <AsyncScreen state={state} header={header} skeleton={<ShiftsSkeleton />} loadingFooter={<ButtonSkeleton />}>
      {(shifts) => <ShiftsBody shifts={shifts} />}
    </AsyncScreen>
  );
}
