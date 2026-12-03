import { router } from 'expo-router';
import { FileText, TrendingUp, Upload, Users } from 'lucide-react-native';
import { View } from 'react-native';

import { AsyncView, BarChart, BarChartSkeleton, SectionHeader } from '@/components';
import { AnimatedNumber, Card, IconButton, IconLabel, ListGroup, ListRow, ProgressBar, ProgressRing, Screen, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { amountProps, formatMoney, formatPercent, getBusinessOverview, getInvoices, getTeam, useService, type BusinessOverview } from '@/services';

const RING = 112;

// Mirrors the loaded dashboard: spend hero, reliability tiles, weekly chart and destinations.
function DashboardSkeleton() {
  const { colors, spacing, radius } = useTheme();
  const tile = { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.line } as const;
  const stat = (
    <Card padding="lg" style={{ flex: 1 }}>
      <SkeletonLine variant="subhead" width="70%" />
      <SkeletonLine variant="title1" width="40%" />
      <SkeletonLine variant="footnote" width="50%" />
    </Card>
  );
  return (
    <>
      <Card variant="primary" padding="xl" radius="xl">
        <View style={{ gap: spacing.md }}>
          <SkeletonLine variant="subhead" width="40%" />
          <SkeletonLine variant="display" width="65%" />
          <SkeletonLine variant="footnote" width="85%" />
        </View>
      </Card>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={[tile, { flex: 1.15, alignItems: 'center', gap: spacing.md }]}>
          <Skeleton circle={RING} />
          <SkeletonLine variant="subhead" width="80%" align="center" />
        </View>
        <View style={{ flex: 1, gap: spacing.md }}>
          {stat}
          {stat}
        </View>
      </View>
      <Card padding="lg">
        <View style={{ gap: spacing.md }}>
          <View style={{ gap: 2 }}>
            <SkeletonLine variant="title3" width="60%" />
            <SkeletonLine variant="subhead" width="45%" />
          </View>
          <BarChartSkeleton />
        </View>
      </Card>
      <View style={{ gap: spacing.md }}>
        <View style={{ gap: 2 }}>
          <SkeletonLine variant="title3" width="50%" />
          <SkeletonLine variant="subhead" width="40%" />
        </View>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ gap: spacing.xs }}>
            <SkeletonLine variant="callout" width="35%" />
            <Skeleton height={6} radius="pill" />
          </View>
        ))}
      </View>
    </>
  );
}

function SpendHero({ data }: { data: BusinessOverview }) {
  const { spacing } = useTheme();
  return (
    <Card variant="primary" padding="xl" radius="xl">
      <View style={{ gap: spacing.md }}>
        <Text variant="subhead" color="onPrimary">
          Spend this month
        </Text>
        <AnimatedNumber value={data.spend.amount} {...amountProps(data.spend.currency)} variant="display" color="onPrimary" />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' }}>
          <IconLabel label={`${formatPercent(data.shipmentsDelta, 1)} more shipments`} icon={TrendingUp} variant="footnote" weight="bold" color="onPrimary" />
          <Text variant="footnote" color="onPrimary">
            · {data.shipmentsThisMonth} sent · {formatMoney(data.avgCost)} each
          </Text>
        </View>
      </View>
    </Card>
  );
}

function ReliabilityRow({ data, open, overdue }: { data: BusinessOverview; open: number; overdue: number }) {
  const { colors, spacing, radius } = useTheme();
  const tile = { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.line } as const;
  return (
    <View style={{ flexDirection: 'row', gap: spacing.md }}>
      <View style={[tile, { flex: 1.15, alignItems: 'center', gap: spacing.md }]}>
        <ProgressRing value={data.onTimeRate} size={RING} strokeWidth={10} tone="success" accessibilityLabel={`${formatPercent(data.onTimeRate, 1)} on time`}>
          <AnimatedNumber value={data.onTimeRate * 100} decimals={1} suffix="%" variant="title2" />
        </ProgressRing>
        <Text variant="subhead" color="textMuted">
          Delivered on time
        </Text>
      </View>
      <View style={{ flex: 1, gap: spacing.md, justifyContent: 'space-between' }}>
        <Card onPress={() => router.push('/orders')} padding="lg" accessibilityLabel={`${data.activeShipments} active shipments`} style={{ flex: 1 }}>
          <Text variant="subhead" color="textMuted">
            On the road
          </Text>
          <AnimatedNumber value={data.activeShipments} variant="title1" />
          <Text variant="footnote" color="primary" weight="bold">
            Track all
          </Text>
        </Card>
        <Card onPress={() => router.push('/business/invoices')} padding="lg" accessibilityLabel={`${open} invoices need attention`} style={{ flex: 1 }}>
          <Text variant="subhead" color="textMuted">
            Invoices due
          </Text>
          <AnimatedNumber value={open} variant="title1" />
          <Text variant="footnote" color={overdue ? 'danger' : 'primaryText'} weight="bold">
            {overdue ? `${overdue} overdue` : 'Review'}
          </Text>
        </Card>
      </View>
    </View>
  );
}

function Destinations({ data }: { data: BusinessOverview }) {
  const { spacing } = useTheme();
  const top = Math.max(...data.topDestinations.map((d) => d.count));
  return (
    <View style={{ gap: spacing.md }}>
      {data.topDestinations.map((d, i) => (
        <View key={d.city} style={{ gap: spacing.xs }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="callout" weight={i === 0 ? 'bold' : 'medium'}>
              {d.city}
            </Text>
            <Text variant="callout" color="textMuted" tabular>
              {d.count}
            </Text>
          </View>
          <ProgressBar value={d.count / top} tone={i === 0 ? 'primary' : 'neutral'} height={6} accessibilityLabel={`${d.city}, ${d.count} shipments`} />
        </View>
      ))}
    </View>
  );
}

export function BusinessDashboardScreen() {
  const { spacing } = useTheme();
  const overview = useService(getBusinessOverview);
  const team = useService(getTeam);
  const invoices = useService(getInvoices);
  const open = invoices.data?.filter((i) => i.status !== 'paid').length;

  return (
    <Screen
      header={{ title: 'Business', variant: 'large', subtitle: overview.data?.companyName, right: <IconButton icon={Upload} label="Bulk upload" variant="tonal" onPress={() => router.push('/business/bulk')} /> }}
      gap="xl"
      refreshing={overview.loading && overview.data !== undefined}
      onRefresh={overview.refetch}
    >
      <AsyncView
        state={overview}
        skeleton={<DashboardSkeleton />}
      >
        {(data) => (
          <>
            <StaggerItem>
              <SpendHero data={data} />
            </StaggerItem>
            <StaggerItem index={1}>
              <ReliabilityRow data={data} open={open ?? 0} overdue={invoices.data?.filter((i) => i.status === 'overdue').length ?? 0} />
            </StaggerItem>
            <StaggerItem index={2}>
              <Card padding="lg">
                <View style={{ gap: spacing.md }}>
                  <View style={{ gap: 2 }}>
                    <Text variant="title3">Shipments this week</Text>
                    <Text variant="subhead" color="textMuted">
                      Tap a day for the count
                    </Text>
                  </View>
                  <BarChart data={data.weekly} accessibilityLabel="Shipments per day this week" formatValue={(v) => `${v} sent`} />
                </View>
              </Card>
            </StaggerItem>
            <StaggerItem index={3} style={{ gap: spacing.md }}>
              <SectionHeader title="Top destinations" subtitle="Where your parcels go" />
              <Destinations data={data} />
            </StaggerItem>
          </>
        )}
      </AsyncView>
      <ListGroup title="Manage">
        <ListRow title="Bulk upload" subtitle="Send hundreds of parcels from a CSV" icon={Upload} onPress={() => router.push('/business/bulk')} />
        <ListRow title="Team" subtitle={team.data ? `${team.data.length} people` : undefined} icon={Users} onPress={() => router.push('/business/team')} />
        <ListRow title="Invoices" subtitle={open ? `${open} need attention` : undefined} icon={FileText} onPress={() => router.push('/business/invoices')} />
      </ListGroup>
    </Screen>
  );
}
