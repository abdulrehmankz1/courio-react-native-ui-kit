import { CircleCheck, Coins, PackageSearch, Star } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncView } from '@/components';
import { Screen, SectionLabel, SegmentedControl, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { formatDayLabel, formatMoney, formatNumber, getRiderHistory, useService, type HistoryTrip } from '@/services';

import { HistoryRow, HistoryRowSkeleton } from './components/HistoryRow';
import { StatStrip, StatStripSkeleton } from './components/StatStrip';
import { TripSheet } from './components/TripSheet';
import { groupByDay, tripTotal } from './logic';

type Filter = 'all' | 'delivered' | 'cancelled';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
] as const;

// Mirrors the loaded body: weekly stats, filter and the first day of trips.
function HistorySkeleton() {
  const { spacing, layout } = useTheme();
  return (
    <View style={{ gap: spacing.xl }}>
      <View style={{ gap: spacing.sm }}>
        <SectionLabel>Last 7 days</SectionLabel>
        <StatStripSkeleton />
      </View>
      <Skeleton height={layout.minTouch + 4} radius="pill" />
      <View style={{ gap: spacing.sm }}>
        <SkeletonLine variant="overline" width={72} />
        {[0, 1, 2, 3].map((i) => (
          <HistoryRowSkeleton key={i} />
        ))}
      </View>
    </View>
  );
}

export function RiderHistoryScreen() {
  const { spacing } = useTheme();
  const state = useService(getRiderHistory, []);
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<HistoryTrip>();

  return (
    <Screen header={{ title: 'Delivery history', variant: 'large', back: true }} gap="xl" refreshing={state.loading && !!state.data} onRefresh={state.refetch}>
      <AsyncView state={state} isEmpty={(d) => d.length === 0} empty={{ icon: PackageSearch, title: 'No deliveries yet', message: 'Completed trips will show up here.' }} skeleton={<HistorySkeleton />}>
        {(trips) => {
          const delivered = trips.filter((t) => t.status === 'delivered');
          const rated = delivered.filter((t) => t.rating);
          const visible = trips.filter((t) => filter === 'all' || t.status === filter);
          const total = trips.reduce((a, t) => a + tripTotal(t), 0);
          const currency = trips[0]?.fare.currency ?? 'USD';
          const average = rated.length ? rated.reduce((a, t) => a + (t.rating ?? 0), 0) / rated.length : 0;
          return (
            <View style={{ gap: spacing.xl }}>
              <StaggerItem index={0} style={{ gap: spacing.sm }}>
                <SectionLabel>Last 7 days</SectionLabel>
                <StatStrip
                  items={[
                    { icon: CircleCheck, label: 'Delivered', value: String(delivered.length) },
                    { icon: Coins, label: 'Earned', value: formatMoney({ amount: total, currency }, { compact: true }) },
                    { icon: Star, label: 'Avg rating', value: formatNumber(average, 1) },
                  ]}
                />
              </StaggerItem>
              <SegmentedControl options={FILTERS} value={filter} onChange={setFilter} accessibilityLabel="Filter deliveries" />
              {groupByDay(visible).map((group, g) => (
                <View key={group.key} style={{ gap: spacing.sm }}>
                  <SectionLabel>{formatDayLabel(group.items[0].at)}</SectionLabel>
                  {group.items.map((trip, i) => (
                    <StaggerItem key={trip.id} index={g + i}>
                      <HistoryRow trip={trip} onPress={() => setOpen(trip)} />
                    </StaggerItem>
                  ))}
                </View>
              ))}
              {visible.length === 0 ? (
                <Text variant="callout" color="textMuted" align="center">
                  Nothing in this filter yet.
                </Text>
              ) : null}
            </View>
          );
        }}
      </AsyncView>
      <TripSheet trip={open} onClose={() => setOpen(undefined)} />
    </Screen>
  );
}
