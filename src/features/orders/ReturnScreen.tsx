import { router } from 'expo-router';
import { useState } from 'react';

import { feedback } from '@/audio';
import { FormScreen } from '@/components';
import { EmptyState, goBack, ListGroup, ListRow, ListRowSkeleton, Screen, useTheme } from '@/design-system';
import { Success } from '@/illustrations';
import { StaggerItem, useSafeAction } from '@/motion';
import { DAY_MS, formatDate, formatMoney, type Order } from '@/services';

import { OrderAsync } from './components/OrderAsync';
import { OrderBlocked } from './components/OrderBlocked';
import { OrderSummary, OrderSummarySkeleton } from './components/OrderSummary';
import { ReasonList, type Reason } from './components/ReasonList';
import { useRouteId, useTrackingData } from './hooks';
import { canDo } from './order-rules';

type Kind = 'refund' | 'exchange';
type Why = 'size' | 'damaged' | 'not_described' | 'changed_mind' | 'late';
type Method = 'pickup' | 'locker';

const STEPS = ['Type', 'Reason', 'Handover', 'Review'] as const;
const KINDS: readonly Reason<Kind>[] = [
  { value: 'refund', label: 'Return for a refund', description: 'Refunded to your original payment method' },
  { value: 'exchange', label: 'Exchange the item', description: 'Same item in another size or color' },
];
const WHY: readonly Reason<Why>[] = [
  { value: 'size', label: "Doesn't fit or wrong size" },
  { value: 'damaged', label: 'Arrived damaged' },
  { value: 'not_described', label: 'Not as described' },
  { value: 'changed_mind', label: 'Changed my mind' },
  { value: 'late', label: 'Arrived too late to use' },
];

const methods = (order: Order): readonly Reason<Method>[] => [
  { value: 'pickup', label: 'Courier pickup', description: `Tomorrow 10:00 AM – 12:00 PM at ${order.drop.line1}` },
  { value: 'locker', label: 'Drop at a Courio Locker', description: 'Any time within 14 days, nearest is 400 m away' },
];

type Draft = { kind: Kind | null; why: Why | null; method: Method | null };

const labelOf = <T extends string>(list: readonly Reason<T>[], v: T | null) => list.find((r) => r.value === v)?.label ?? '';

function StepBody({ order, step, draft, set }: { order: Order; step: number; draft: Draft; set: (patch: Partial<Draft>) => void }) {
  const { spacing } = useTheme();
  if (step === 0) return <ReasonList title="What would you like to do?" reasons={KINDS} value={draft.kind} onChange={(kind) => set({ kind })} />;
  if (step === 1) return <ReasonList title="Why are you returning it?" reasons={WHY} value={draft.why} onChange={(why) => set({ why })} />;
  if (step === 2)
    return (
      <ReasonList title="How will you hand it over?" footer="Repack the item in its original box if you can." reasons={methods(order)} value={draft.method} onChange={(method) => set({ method })} />
    );
  return (
    <StaggerItem index={0} style={{ gap: spacing.lg }}>
      <ListGroup title="Summary">
        <ListRow title="Request" value={labelOf(KINDS, draft.kind)} />
        <ListRow title="Reason" value={labelOf(WHY, draft.why)} />
        <ListRow title="Handover" value={labelOf(methods(order), draft.method)} />
        <ListRow title={draft.kind === 'exchange' ? 'Cost' : 'Estimated refund'} value={draft.kind === 'exchange' ? 'Free' : formatMoney(order.total)} />
      </ListGroup>
    </StaggerItem>
  );
}

export function ReturnScreen() {
  const id = useRouteId();
  const state = useTrackingData(id);
  const { illustration } = useTheme();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>({ kind: null, why: null, method: null });
  const [saving, setSaving] = useState(false);
  const runOnce = useSafeAction();
  const [done, setDone] = useState(false);
  const ready = [draft.kind, draft.why, draft.method, true][step];
  const allowed = !!state.data && canDo('return', state.data.order);

  const next = () => {
    if (step < STEPS.length - 1) return setStep(step + 1);
    setSaving(true);
    runOnce(() => {
      setSaving(false);
      setDone(true);
      feedback.success();
    }, 800);
  };

  if (done && state.data) {
    const code = state.data.order.code.replace('CR', 'RMA');
    return (
      <Screen header={{ title: 'Return booked', variant: 'transparent', back: false }}>
        <EmptyState
          illustration={<Success width={220} palette={illustration} />}
          title={`${draft.kind === 'exchange' ? 'Exchange' : 'Return'} ${code} booked`}
          message={
            draft.method === 'pickup'
              ? 'A courier collects it tomorrow between 10:00 AM and 12:00 PM. Show the QR code from your email.'
              : 'Drop it at any Courio Locker within 14 days. Your locker code is in your email.'
          }
          action={{ label: 'View order', onPress: () => router.dismissTo({ pathname: '/orders/[id]', params: { id } }) }}
          secondaryAction={{ label: 'Back to orders', onPress: () => router.replace('/orders') }}
        />
      </Screen>
    );
  }

  return (
    <FormScreen
      header={{ title: 'Return or exchange', back: step > 0 ? () => setStep(step - 1) : goBack }}
      steps={STEPS}
      step={step}
      submitLabel={step === STEPS.length - 1 ? 'Book return' : 'Continue'}
      onSubmit={next}
      submitting={saving}
      disabled={!ready || !allowed}
    >
      <OrderAsync
        state={state}
        skeleton={
          <>
            <OrderSummarySkeleton />
            <ReasonList title="What would you like to do?" reasons={KINDS} value={draft.kind} onChange={(kind) => setDraft((d) => ({ ...d, kind }))} />
            <ListGroup title="Return policy" footer="Pack the item with its original tags. The courier brings a prepaid label.">
              <ListRowSkeleton icon={false} />
              <ListRowSkeleton icon={false} subtitle={false} value />
              <ListRowSkeleton icon={false} subtitle={false} value />
            </ListGroup>
          </>
        }
      >
        {({ order }) =>
          !canDo('return', order) ? (
            <OrderBlocked action="return" order={order} />
          ) : (
          <>
            <OrderSummary order={order} />
            <StaggerItem key={step} index={1}>
              <StepBody order={order} step={step} draft={draft} set={(p) => setDraft((d) => ({ ...d, ...p }))} />
            </StaggerItem>
            {step < STEPS.length - 1 ? (
              <StaggerItem index={2}>
                <ListGroup title="Return policy" footer="Pack the item with its original tags. The courier brings a prepaid label.">
                  <ListRow title={order.package.description} subtitle={`Qty 1 · ${order.package.weightKg} kg`} />
                  <ListRow title={draft.kind === 'exchange' ? 'Exchange cost' : 'Refund estimate'} value={draft.kind === 'exchange' ? 'Free' : formatMoney(order.total)} />
                  <ListRow title="Return by" value={formatDate(new Date(Date.parse(order.eta) + 14 * DAY_MS).toISOString(), { weekday: true })} />
                </ListGroup>
              </StaggerItem>
            ) : null}
          </>
          )
        }
      </OrderAsync>
    </FormScreen>
  );
}
