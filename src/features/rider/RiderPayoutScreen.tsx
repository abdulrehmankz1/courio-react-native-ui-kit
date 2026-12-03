import { router } from 'expo-router';
import { Landmark } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncScreen } from '@/components';
import { AnimatedNumber, Button, ButtonSkeleton, Chip, ChipSkeleton, Dialog, EmptyState, ListGroup, ListRow, ListRowSkeleton, Screen, SkeletonLine, Text, useDisclosure, useTheme } from '@/design-system';
import { Success } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { currencySymbol, formatDate, formatMoney, getPayoutOverview, roundTo, useService, type Money, type PayoutOverview } from '@/services';

import { PayoutMethodCard } from './components/PayoutMethodCard';
import { AmountSkeleton, TileCardSkeleton } from './components/skeletons';
import { cashOutFee } from './logic';

const QUICK = [100, 250] as const;

// Mirrors PayoutBody: balance, amount chips, method cards and the summary group.
function PayoutSkeleton() {
  const { spacing, layout } = useTheme();
  const methodSide = (
    <View style={{ alignItems: 'flex-end', gap: spacing.xs }}>
      <View style={{ minHeight: layout.minTouch, justifyContent: 'center' }}>
        <SkeletonLine variant="footnote" width={22} />
      </View>
      <SkeletonLine variant="footnote" width={44} />
    </View>
  );
  return (
    <View style={{ gap: spacing.xl }}>
      <AmountSkeleton />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {[72, 72, 110].map((w, i) => (
          <ChipSkeleton key={i} width={w} />
        ))}
      </View>
      <View style={{ gap: spacing.md }}>
        <TileCardSkeleton trailing={methodSide} />
        <TileCardSkeleton trailing={methodSide} />
      </View>
      <ListGroup>
        {[0, 1, 2].map((i) => (
          <ListRowSkeleton key={i} icon={false} subtitle={false} value />
        ))}
      </ListGroup>
    </View>
  );
}

function PayoutBody({ overview }: { overview: PayoutOverview }) {
  const { spacing, illustration } = useTheme();
  const { available, methods } = overview;
  const [methodId, setMethodId] = useState(methods[0].id);
  const [amount, setAmount] = useState(available.amount);
  const [done, setDone] = useState<{ net: number; speed: string; left: number }>();
  const method = methods.find((m) => m.id === methodId) ?? methods[0];
  const fee = cashOutFee(amount, method);
  const net = roundTo(amount - fee, available.currency);
  const money = (n: number): Money => ({ amount: n, currency: available.currency });
  const header = { title: 'Cash out', back: true } as const;
  const confirm = useDisclosure();
  const finish = () => setDone({ net, speed: method.speed, left: roundTo(available.amount - amount, available.currency) });

  if (done) {
    return (
      <Screen header={header} footer={<Button label="Back to earnings" onPress={() => router.replace('/rider/earnings')} />}>
        <EmptyState
          illustration={<Success palette={illustration} width={220} />}
          title={`${formatMoney(money(done.net))} is on its way`}
          message={`${done.speed}. ${formatMoney(money(done.left))} stays available in your balance.`}
        />
      </Screen>
    );
  }

  return (
    <Screen header={header} gap="xl" footer={<Button label={`Cash out ${formatMoney(money(net))}`} onPress={confirm.open} />}>
      <StaggerItem index={0} style={{ gap: spacing.xs }}>
        <Text variant="overline" color="textSubtle" uppercase>
          Available balance
        </Text>
        <AnimatedNumber value={available.amount} decimals={2} prefix={currencySymbol(available.currency)} variant="display" />
        <Text variant="subhead" color="textMuted">
          {`${formatMoney(overview.pending)} pending · next free payout ${formatDate(overview.nextAutoPayout, { weekday: true })}`}
        </Text>
      </StaggerItem>
      <StaggerItem index={1} style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
        {QUICK.filter((q) => q < available.amount).map((q) => (
          <Chip key={q} label={formatMoney(money(q), { decimals: false })} selected={amount === q} onPress={() => setAmount(q)} />
        ))}
        <Chip label="Everything" selected={amount === available.amount} onPress={() => setAmount(available.amount)} />
      </StaggerItem>
      <View style={{ gap: spacing.md }}>
        {methods.map((m, i) => (
          <StaggerItem key={m.id} index={i + 2}>
            <PayoutMethodCard method={m} selected={m.id === method.id} fee={cashOutFee(amount, m)} onSelect={() => setMethodId(m.id)} />
          </StaggerItem>
        ))}
      </View>
      <StaggerItem index={4}>
        <ListGroup footer={`Cash you collected on deliveries (${formatMoney(overview.cashInHand)}) is settled separately.`}>
          <ListRow title="Cash out" value={formatMoney(money(amount))} />
          <ListRow title="Fee" value={fee ? `−${formatMoney(money(fee))}` : 'Free'} />
          <ListRow title="You receive" value={formatMoney(money(net))} />
        </ListGroup>
      </StaggerItem>
      <Dialog
        visible={confirm.visible}
        onClose={confirm.close}
        icon={Landmark}
        title={`Cash out ${formatMoney(money(net))}?`}
        message={`${method.label} ${method.detail} · ${method.speed}${fee ? `. A ${formatMoney(money(fee))} fee applies.` : '.'}`}
        actions={[
          { label: 'Not now', tone: 'cancel' },
          { label: 'Confirm cash out', tone: 'primary', onPress: finish },
        ]}
      />
    </Screen>
  );
}

export function RiderPayoutScreen() {
  const state = useService(getPayoutOverview, []);
  return (
    <AsyncScreen state={state} header={{ title: 'Cash out', back: true }} skeleton={<PayoutSkeleton />} loadingFooter={<ButtonSkeleton />}>
      {(overview) => <PayoutBody overview={overview} />}
    </AsyncScreen>
  );
}
