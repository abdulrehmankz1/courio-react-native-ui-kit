import { Info } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';

import { FormScreen } from '@/components';
import { Card, Chip, goBack, IconLabel, Text, toast, useTheme } from '@/design-system';
import { StaggerItem, useSafeAction } from '@/motion';
import { formatDate, type Tracking } from '@/services';

import { OrderAsync } from './components/OrderAsync';
import { OrderBlocked } from './components/OrderBlocked';
import { OrderSummary, OrderSummarySkeleton } from './components/OrderSummary';
import { ReasonList } from './components/ReasonList';
import { useRouteId, useTrackingData } from './hooks';
import { canDo } from './order-rules';
import { DELIVERY_WINDOWS, isWindowOpen, slotsLeft, upcomingDays, windowStartIso } from './schedule';
import { useOrderActivityStore } from './store';

export function RescheduleScreen() {
  const { spacing, layout } = useTheme();
  const id = useRouteId();
  const state = useTrackingData(id);
  const patch = useOrderActivityStore((s) => s.patch);
  const days = useMemo(() => upcomingDays(7), []);
  const [dayKey, setDayKey] = useState(days[1].key);
  const [windowId, setWindowId] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const runOnce = useSafeAction();
  const day = days.find((d) => d.key === dayKey) ?? days[0];
  const dayIndex = days.findIndex((d) => d.key === day.key);
  const windows = DELIVERY_WINDOWS.map((w, i) => {
    const open = isWindowOpen(day, w);
    const left = slotsLeft(dayIndex, i);
    return { value: w.id, label: w.label, disabled: !open, description: !open ? 'No longer available today' : left === 1 ? 'Last slot' : `${left} slots left` };
  });

  const pickDay = (key: string) => {
    setDayKey(key);
    const next = days.find((d) => d.key === key);
    const current = DELIVERY_WINDOWS.find((w) => w.id === windowId);
    if (next && current && !isWindowOpen(next, current)) setWindowId(null);
  };

  const submit = () => {
    const w = DELIVERY_WINDOWS.find((x) => x.id === windowId);
    if (!w || !state.data || !isWindowOpen(day, w)) return setError('Choose a delivery window');
    setSaving(true);
    runOnce(() => {
      patch(id, { eta: windowStartIso(day, w) });
      toast.success('Delivery rescheduled', `${day.label}, ${w.label}. ${state.data?.courier ? `${state.data.courier.name.split(' ')[0]} has been notified.` : ''}`.trim());
      goBack();
    }, 700);
  };

  // Only the order summary depends on data, so the loading state renders the same form around its skeleton.
  const body = (data?: Tracking) => (
    <>
      <StaggerItem index={0}>
        {data ? <OrderSummary order={data.order} caption={`Currently ${formatDate(data.order.eta, { weekday: true, time: true })}`} /> : <OrderSummarySkeleton />}
      </StaggerItem>
      <StaggerItem index={1} style={{ gap: spacing.sm }}>
        <Text variant="subhead" weight="semibold">
          Day
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -layout.screenGutter }}
          contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: layout.screenGutter }}
        >
          {days.map((d) => (
            <Chip key={d.key} label={d.label} selected={d.key === dayKey} onPress={() => pickDay(d.key)} />
          ))}
        </ScrollView>
      </StaggerItem>
      <StaggerItem index={2}>
        <ReasonList
          title="Delivery window"
          reasons={windows}
          value={windowId}
          onChange={(v) => {
            setWindowId(v);
            setError(undefined);
          }}
          error={error}
        />
      </StaggerItem>
      <Card variant="filled">
        <IconLabel icon={Info} align="start" variant="subhead" color="textMuted" label="Rescheduling is free once per order. The parcel stays sealed at the nearest Courio hub until the new window." />
      </Card>
    </>
  );

  return (
    <FormScreen header={{ title: 'Reschedule', back: true }} submitLabel="Confirm new time" onSubmit={submit} submitting={saving} disabled={!state.data || !windowId || !canDo('reschedule', state.data.order)}>
      <OrderAsync state={state} skeleton={body()}>{(data) => (canDo('reschedule', data.order) || saving ? body(data) : <OrderBlocked action="reschedule" order={data.order} />)}</OrderAsync>
    </FormScreen>
  );
}
