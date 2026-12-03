import { router } from 'expo-router';
import { HandHeart } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { formatAmountInput, RouteStops, RouteStopsSkeleton, sanitizeAmount } from '@/components';
import { AnimatedNumber, Avatar, Button, Card, Chip, ChipSkeleton, IconLabel, Input, Screen, Skeleton, SkeletonLine, Text, toast, useTheme } from '@/design-system';
import { StaggerItem, useSafeAction } from '@/motion';
import { currencyDigits, currencySymbol, formatDistance, formatMoney, formatTime, type Tracking } from '@/services';

import { OrderAsync } from '../orders/components/OrderAsync';
import { OrderBlocked } from '../orders/components/OrderBlocked';
import { canDo } from '../orders/order-rules';
import { useRouteId, useTrackingData } from '../orders/hooks';
import { useOrderActivityStore } from '../orders/store';
import { parseTip, tipPresets } from './tips';

type Choice = number | 'custom';

function TipForm({
  data,
  choice,
  setChoice,
  custom,
  setCustom,
  error,
}: {
  data: Tracking;
  choice: Choice;
  setChoice: (c: Choice) => void;
  custom: string;
  setCustom: (v: string) => void;
  error?: string;
}) {
  const { spacing } = useTheme();
  const { order, courier } = data;
  const currency = order.total.currency;
  const first = courier?.name.split(' ')[0] ?? 'your courier';
  const amount = choice === 'custom' ? parseTip(custom, currency).amount : choice;
  return (
    <>
      <StaggerItem index={0} style={{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.lg }}>
        {courier ? <Avatar name={courier.name} uri={courier.avatarUrl} size="xl" ring /> : null}
        <Text variant="title2" align="center">
          Say thanks to {first}
        </Text>
        <Text variant="subhead" color="textMuted" align="center" style={{ maxWidth: 300 }}>
          {first} keeps 100% of every tip. It is added to the {formatMoney(order.total)} you paid for {order.code}.
        </Text>
      </StaggerItem>
      <StaggerItem index={1} style={{ alignItems: 'center' }}>
        <AnimatedNumber value={amount} decimals={currencyDigits(currency)} prefix={currencySymbol(currency)} duration={420} accessibilityLabel={`Tip ${formatMoney({ amount, currency })}`} />
      </StaggerItem>
      <StaggerItem index={2} style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm }}>
          {tipPresets(currency).map((n) => (
            <Chip key={n} label={formatMoney({ amount: n, currency }, { decimals: false })} selected={choice === n} onPress={() => setChoice(n)} />
          ))}
          <Chip label="Custom" selected={choice === 'custom'} onPress={() => setChoice('custom')} />
        </View>
        {choice === 'custom' ? (
          <Input
            label="Custom amount"
            placeholder={`e.g. ${tipPresets(currency)[1]}`}
            keyboardType={currencyDigits(currency) > 0 ? 'decimal-pad' : 'number-pad'}
            inputMode={currencyDigits(currency) > 0 ? 'decimal' : 'numeric'}
            value={custom}
            onChangeText={(t) => setCustom(sanitizeAmount(t, { decimals: currencyDigits(currency), maxIntegerDigits: 6 }))}
            onBlur={() => setCustom(formatAmountInput(custom, currencyDigits(currency)))}
            error={custom ? error : undefined}
            accessibilityHint={currencyDigits(currency) > 0 ? 'Up to two decimal places' : 'Whole amounts only'}
            returnKeyType="done"
            autoFocus
            right={
              <Text variant="callout" color="textMuted">
                {currency}
              </Text>
            }
          />
        ) : null}
      </StaggerItem>
      <StaggerItem index={3}>
        <Card variant="outlined">
          <View style={{ gap: spacing.md }}>
            <Text variant="overline" color="textSubtle" uppercase>
              Delivery recap
            </Text>
            <RouteStops from={order.pickup.line1} fromCaption={`Picked up · ${order.pickup.area}`} to={order.drop.line1} toCaption={`Delivered ${formatTime(order.eta)} · ${formatDistance(order.distanceKm)}`} />
          </View>
        </Card>
      </StaggerItem>
      <IconLabel icon={HandHeart} align="start" justify="center" variant="footnote" color="textSubtle" label="Charged to the payment method used for this order" />
    </>
  );
}

// Mirrors TipForm: courier header, amount, preset chips, recap card and the footnote.
function TipSkeleton({ chips }: { chips: number }) {
  const { spacing, layout } = useTheme();
  return (
    <>
      <View style={{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.lg }}>
        <Skeleton circle={layout.avatarSize.xl} />
        <SkeletonLine variant="title2" width="55%" align="center" />
        <View style={{ width: '85%', maxWidth: 300 }}>
          <SkeletonLine variant="subhead" lines={2} lastWidth="60%" align="center" />
        </View>
      </View>
      <View style={{ alignItems: 'center' }}>
        <SkeletonLine variant="numeric" width={96} align="center" />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm }}>
        {Array.from({ length: chips }, (_, i) => (
          <ChipSkeleton key={i} width={64} />
        ))}
      </View>
      <Card variant="outlined">
        <View style={{ gap: spacing.md }}>
          <SkeletonLine variant="overline" width={110} />
          <RouteStopsSkeleton />
        </View>
      </Card>
      <SkeletonLine variant="footnote" width="75%" align="center" />
    </>
  );
}

export function TipScreen() {
  const id = useRouteId();
  const state = useTrackingData(id);
  const setTip = useOrderActivityStore((s) => s.setTip);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [custom, setCustom] = useState('');
  const [saving, setSaving] = useState(false);
  const runOnce = useSafeAction();
  const currency = state.data?.order.total.currency ?? 'USD';
  const picked = choice ?? tipPresets(currency)[1];
  const parsed = picked === 'custom' ? parseTip(custom, currency) : { amount: picked, error: undefined };
  const label = parsed.error ? 'Add a tip' : `Add ${formatMoney({ amount: parsed.amount, currency })} tip`;
  const done = () => router.replace({ pathname: '/orders/[id]', params: { id } });

  const send = () => {
    if (parsed.error || saving) return;
    setSaving(true);
    runOnce(() => {
      setTip(id, { amount: parsed.amount, currency });
      toast.success('Tip sent', `${state.data?.courier?.name.split(' ')[0] ?? 'Your courier'} will see it right away.`);
      done();
    }, 700);
  };

  return (
    <Screen
      header={{ title: 'Tip courier', back: true, right: <Button label="Skip" variant="ghost" size="sm" fullWidth={false} onPress={done} /> }}
      gap="xxl"
      footer={(state.data && canDo('tip', state.data.order)) || (state.loading && !state.data) ? <Button label={label} disabled={!!parsed.error || !state.data} loading={saving} onPress={send} /> : undefined}
    >
      <OrderAsync state={state} skeleton={<TipSkeleton chips={tipPresets(currency).length + 1} />}>{(data) => !canDo('tip', data.order) ? <OrderBlocked action="tip" order={data.order} /> : <TipForm data={data} choice={picked} setChoice={setChoice} custom={custom} setCustom={setCustom} error={parsed.error} />}</OrderAsync>
    </Screen>
  );
}
