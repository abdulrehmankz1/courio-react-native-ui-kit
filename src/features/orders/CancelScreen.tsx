import { router } from 'expo-router';
import { BadgeCheck, CircleAlert, TriangleAlert, XCircle } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, ButtonSkeleton, Card, Dialog, EmptyState, IconLabel, Input, Screen, Text, toast, useDisclosure, useTheme } from '@/design-system';
import { StaggerItem, useSafeAction } from '@/motion';
import { formatMoney, type Order } from '@/services';

import { OrderAsync } from './components/OrderAsync';
import { NoticeCardSkeleton, OrderSummary, OrderSummarySkeleton } from './components/OrderSummary';
import { ReasonList, type Reason } from './components/ReasonList';
import { useRouteId, useTrackingData } from './hooks';
import { canCancel, cancellationFee } from './order-rules';
import { useOrderActivityStore } from './store';

type CancelReason = 'not_needed' | 'wrong_address' | 'too_slow' | 'price' | 'mistake' | 'other';

const REASONS: readonly Reason<CancelReason>[] = [
  { value: 'not_needed', label: 'I no longer need this delivery' },
  { value: 'wrong_address', label: 'Wrong pickup or drop-off address', description: 'You can also edit instructions instead' },
  { value: 'too_slow', label: 'It is taking too long' },
  { value: 'price', label: 'The price is higher than expected' },
  { value: 'mistake', label: 'Booked by mistake' },
  { value: 'other', label: 'Something else' },
];

function FeeNotice({ order }: { order: Order }) {
  const fee = cancellationFee(order);
  const refund = fee ? { ...order.total, amount: Math.max(0, order.total.amount - fee.amount) } : order.total;
  return (
    <Card variant={fee ? 'filled' : 'peach'}>
      <IconLabel
        icon={fee ? TriangleAlert : BadgeCheck}
        iconColor={fee ? 'warning' : 'success'}
        variant="bodyStrong"
        align="start"
        gap="md"
        fill
        label={
          <View style={{ gap: 2 }}>
            <Text variant="bodyStrong">{fee ? `${formatMoney(fee)} cancellation fee` : 'Free cancellation'}</Text>
            <Text variant="subhead" color="textMuted">
              {fee
                ? `Your courier is already heading to pickup. We refund ${formatMoney(refund)} to your original payment method.`
                : `We refund the full ${formatMoney(refund)} to your original payment method within minutes.`}
            </Text>
          </View>
        }
      />
    </Card>
  );
}

export function CancelScreen() {
  const { spacing } = useTheme();
  const id = useRouteId();
  const state = useTrackingData(id);
  const patch = useOrderActivityStore((s) => s.patch);
  const confirm = useDisclosure();
  const [reason, setReason] = useState<CancelReason | null>(null);
  const [other, setOther] = useState('');
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const runOnce = useSafeAction();
  const order = state.data?.order;
  const allowed = order ? canCancel(order) : false;

  const review = () => {
    if (!reason) return setError('Choose a reason so we can improve');
    if (reason === 'other' && other.trim().length < 5) return setError('Tell us a little more, at least 5 characters');
    setError(undefined);
    confirm.open();
  };

  const cancel = () => {
    if (!order || !reason) return;
    setSaving(true);
    runOnce(() => {
      const label = reason === 'other' ? other.trim() : (REASONS.find((r) => r.value === reason)?.label ?? '');
      patch(order.id, { status: 'cancelled', cancelReason: label });
      toast.success(`${order.code} cancelled`, 'Your refund is on its way.');
      router.replace({ pathname: '/orders/[id]', params: { id: order.id } });
    }, 700);
  };

  return (
    <>
      <Screen
        header={{ title: 'Cancel order', back: true }}
        gap="xl"
        footer={allowed ? <Button label="Cancel order" variant="danger" leftIcon={XCircle} loading={saving} onPress={review} /> : state.loading && !state.data ? <ButtonSkeleton /> : undefined}
      >
        <OrderAsync
          state={state}
          skeleton={
            <>
              <OrderSummarySkeleton />
              <NoticeCardSkeleton />
              <ReasonList title="Why are you cancelling?" reasons={REASONS} value={reason} onChange={setReason} />
            </>
          }
        >
          {({ order: o }) =>
            canCancel(o) ? (
              <>
                <StaggerItem index={0}>
                  <OrderSummary order={o} />
                </StaggerItem>
                <StaggerItem index={1}>
                  <FeeNotice order={o} />
                </StaggerItem>
                <StaggerItem index={2} style={{ gap: spacing.md }}>
                  <ReasonList
                    title="Why are you cancelling?"
                    reasons={REASONS}
                    value={reason}
                    onChange={(v) => {
                      setReason(v);
                      setError(undefined);
                    }}
                    error={reason === 'other' ? undefined : error}
                  />
                  {reason === 'other' ? <Input label="Tell us more" placeholder="What made you cancel?" multiline maxLength={240} counter value={other} onChangeText={setOther} error={error} /> : null}
                </StaggerItem>
              </>
            ) : (
              <EmptyState
                icon={CircleAlert}
                title="This order can't be cancelled"
                message={`${o.code} is already ${o.status === 'cancelled' ? 'cancelled' : 'on its way or finished'}. If something is wrong, we'll help you sort it out.`}
                action={{ label: 'Report a problem', onPress: () => router.replace({ pathname: '/report/[id]', params: { id: o.id } }) }}
              />
            )
          }
        </OrderAsync>
      </Screen>
      <Dialog
        visible={confirm.visible}
        onClose={confirm.close}
        tone="danger"
        icon={XCircle}
        title={`Cancel ${order?.code ?? 'order'}?`}
        message={order && cancellationFee(order) ? `A ${formatMoney(cancellationFee(order) ?? order.total)} fee applies. This can't be undone.` : "You'll get a full refund. This can't be undone."}
        actions={[
          { label: 'Keep order', tone: 'cancel' },
          { label: 'Cancel order', tone: 'danger', onPress: cancel },
        ]}
      />
    </>
  );
}
