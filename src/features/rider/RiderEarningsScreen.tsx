import { router } from 'expo-router';
import { Gift, HandCoins, Package, Receipt, TrendingUp } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncView, BarChart, BarChartSkeleton } from '@/components';
import { AnimatedNumber, Button, Card, ListGroup, ListRow, ListRowSkeleton, Screen, SegmentedControl, SkeletonLine, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { currencySymbol, formatMoney, getEarnings, useService, type EarningsPeriod, type Money } from '@/services';

import { AmountSkeleton } from './components/skeletons';
import { earningsBreakdown } from './logic';

const PERIODS = [
  { value: 'daily', label: 'Day' },
  { value: 'weekly', label: 'Week' },
  { value: 'monthly', label: 'Month' },
] as const;

const CAPTION: Record<EarningsPeriod, string> = { daily: 'Today', weekly: 'This week', monthly: 'Last 4 weeks' };
const BEST: Record<EarningsPeriod, string> = { daily: 'Busiest window', weekly: 'Best day', monthly: 'Best week' };

// Mirrors the loaded body: total, chart card and the breakdown group.
function EarningsSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }}>
      <AmountSkeleton />
      <Card variant="outlined" style={{ gap: spacing.md }}>
        <BarChartSkeleton />
        <SkeletonLine variant="footnote" width="70%" />
      </Card>
      <View style={{ gap: spacing.sm }}>
        <SkeletonLine variant="overline" width={80} />
        <ListGroup>
          {[0, 1, 2, 3, 4].map((i) => (
            <ListRowSkeleton key={i} subtitle={false} value={i < 4} />
          ))}
        </ListGroup>
      </View>
    </View>
  );
}

export function RiderEarningsScreen() {
  const { spacing } = useTheme();
  const [period, setPeriod] = useState<EarningsPeriod>('weekly');
  const state = useService(() => getEarnings(period), [period]);
  const money = (amount: number, like: Money) => formatMoney({ amount, currency: like.currency });

  return (
    <Screen
      header={{ title: 'Earnings', back: true }}
      gap="xl"
      refreshing={state.loading && !!state.data}
      onRefresh={state.refetch}
      footer={<Button label="Cash out" onPress={() => router.push('/rider/payout')} />}
    >
      <SegmentedControl options={PERIODS} value={period} onChange={setPeriod} accessibilityLabel="Earnings period" />
      <AsyncView state={state} skeleton={<EarningsSkeleton />}>
        {(summary) => {
          const b = earningsBreakdown(summary);
          return (
            <View style={{ gap: spacing.xl }}>
              <StaggerItem index={0} style={{ gap: spacing.xs }}>
                <Text variant="overline" color="textSubtle" uppercase>
                  {CAPTION[period]}
                </Text>
                <AnimatedNumber value={summary.total.amount} decimals={2} prefix={currencySymbol(summary.total.currency)} variant="display" duration={900} />
                <Text variant="subhead" color="textMuted">
                  {`${summary.trips} trips · ${money(b.perTrip, summary.total)} per trip`}
                </Text>
              </StaggerItem>
              <StaggerItem index={1}>
                <Card variant="outlined" style={{ gap: spacing.md }}>
                  <BarChart data={summary.series} accessibilityLabel={`${CAPTION[period]} earnings chart`} formatValue={(v) => formatMoney({ amount: v, currency: summary.total.currency })} />
                  <Text variant="footnote" color="textMuted">
                    {`${BEST[period]}: ${b.best.label} with ${money(b.best.value, summary.total)}`}
                  </Text>
                </Card>
              </StaggerItem>
              <StaggerItem index={2}>
                <ListGroup title="Breakdown">
                  <ListRow title="Delivery fares" icon={Package} value={money(b.fares, summary.total)} />
                  <ListRow title="Tips" icon={HandCoins} value={money(summary.tips.amount, summary.total)} />
                  <ListRow title="Incentives and bonuses" icon={Gift} value={money(summary.incentives.amount, summary.total)} />
                  <ListRow title="Average per trip" icon={TrendingUp} value={money(b.perTrip, summary.total)} />
                  <ListRow title="Delivery history" icon={Receipt} chevron onPress={() => router.push('/rider/history')} />
                </ListGroup>
              </StaggerItem>
            </View>
          );
        }}
      </AsyncView>
    </Screen>
  );
}
