import { router } from 'expo-router';
import { Clock, Landmark, Star, Route, FileCheck2, CalendarClock, Wallet, History, Package } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { AsyncView, ZoneMap } from '@/components';
import { Button, ListGroup, ListRow, ListRowSkeleton, Screen, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { StaggerItem, useNow, useTimingValue } from '@/motion';
import { formatNumber, getRiderOverview, MINUTE_MS, getZones, useService, type RiderOverview, type Zone } from '@/services';
import { useRiderStore, useRoleStore } from '@/store';

import { DemandHint } from './components/DemandHint';
import { EarningsHero } from './components/EarningsHero';
import { RiderHomeHeader } from './components/RiderHomeHeader';
import { OfferBanner } from './components/OfferBanner';
import { OnlineSweep } from './components/OnlineSweep';
import { ONLINE_TOGGLE, OnlineToggle } from './components/OnlineToggle';
import { AmountSkeleton } from './components/skeletons';
import { StatStrip, StatStripSkeleton } from './components/StatStrip';
import { useIncomingRequest } from './hooks/use-incoming-request';
import { useOnline } from './hooks/use-online';
import { hottestZone, RIDER_SPOT, tripsToday, zoneMapSummary } from './logic';
import { useRiderJobStore } from './store';

const MAP_PEEK = 300;

const shortcuts = [
  { title: 'Earnings', subtitle: 'Daily, weekly and monthly', icon: Wallet, href: '/rider/earnings' },
  { title: 'Shifts', subtitle: 'Book peak hours with bonuses', icon: CalendarClock, href: '/rider/shifts' },
  { title: 'Cash out', subtitle: 'Move your balance to your bank', icon: Landmark, href: '/rider/payout' },
  { title: 'Delivery history', icon: History, href: '/rider/history' },
  { title: 'Documents', subtitle: 'Keep your verification current', icon: FileCheck2, href: '/rider/documents' },
] as const;

// Mirrors Panel: status row with toggle, earnings hero with goal, stats and shortcuts.
function HomeSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <SkeletonLine variant="title3" width="60%" />
          <SkeletonLine variant="subhead" width="85%" />
        </View>
        <Skeleton width={ONLINE_TOGGLE.width} height={ONLINE_TOGGLE.height} radius="pill" />
      </View>
      <View style={{ gap: spacing.md }}>
        <AmountSkeleton />
        <View style={{ gap: spacing.sm }}>
          <Skeleton height={8} radius="pill" />
          <SkeletonLine variant="footnote" width="65%" />
        </View>
      </View>
      <StatStripSkeleton />
      <ListGroup title="Your work">
        {shortcuts.map((s) => (
          <ListRowSkeleton key={s.title} subtitle={'subtitle' in s} />
        ))}
      </ListGroup>
    </View>
  );
}

function Panel({ overview, zones }: { overview: RiderOverview; zones?: Zone[] }) {
  const { colors, spacing } = useTheme();
  const { online, setOnline } = useOnline();
  const offer = useIncomingRequest();
  const trips = useRiderStore((s) => s.trips);
  const today = tripsToday(trips, useNow(MINUTE_MS));
  const extraTrips = today.count;
  const extraEarned = today.earned;
  const { stats } = overview;
  const hot = zones ? hottestZone(zones) : undefined;

  return (
    <View style={{ gap: spacing.xl }}>
      <StaggerItem index={0}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ flex: 1, gap: spacing.xxs }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: online ? colors.success : colors.textSubtle }} />
              <Text variant="title3">{online ? "You're online" : "You're offline"}</Text>
            </View>
            <Text variant="subhead" color="textMuted">
              {online ? `Looking for requests in ${overview.zone}` : 'Go online to start receiving requests'}
            </Text>
          </View>
          <OnlineToggle online={online} onChange={setOnline} />
        </View>
      </StaggerItem>
      {offer ? <OfferBanner offer={offer} /> : null}
      <StaggerItem index={1}>
        <EarningsHero
          label="Today"
          amount={{ ...stats.todayEarnings, amount: stats.todayEarnings.amount + extraEarned }}
          caption={`${stats.level} · ${formatNumber(stats.acceptanceRate * 100)}% acceptance`}
          goal={{ ...overview.goal, done: overview.goal.done + extraTrips }}
        />
      </StaggerItem>
      <StaggerItem index={2}>
        <StatStrip
          items={[
            { icon: Package, label: 'Trips', value: String(stats.trips + extraTrips) },
            { icon: Clock, label: 'Online', value: `${stats.onlineHours} h` },
            { icon: Star, label: 'Rating', value: formatNumber(stats.rating, 2) },
          ]}
        />
      </StaggerItem>
      {hot ? (
        <StaggerItem index={3}>
          <DemandHint zone={hot} />
        </StaggerItem>
      ) : null}
      <StaggerItem index={4}>
        <ListGroup title="Your work">
          {shortcuts.map((s) => (
            <ListRow key={s.title} title={s.title} subtitle={'subtitle' in s ? s.subtitle : undefined} icon={s.icon} chevron onPress={() => router.push(s.href)} />
          ))}
        </ListGroup>
      </StaggerItem>
    </View>
  );
}

function RiderHome() {
  const { colors, radius, layout, spacing } = useTheme();
  const { online } = useOnline();
  const setRole = useRoleStore((s) => s.setRole);
  const job = useRiderJobStore((s) => s.request);
  const overview = useService(getRiderOverview, []);
  const zones = useService(getZones, []);
  const mapFade = useTimingValue(online ? 1 : 0.75, 'slow');
  const mapStyle = useAnimatedStyle(() => ({ opacity: mapFade.value }));

  const switchMode = () => {
    setRole('customer');
    router.replace('/home');
  };

  const footer = job ? <Button label="Resume delivery" leftIcon={Route} onPress={() => router.push('/rider/navigate')} /> : undefined;

  return (
    <Screen
      header={false}
      padded={false}
      safeTop={false}
      gap="none"
      footer={footer}
      overlay={
        <>
          <OnlineSweep online={online} />
          <RiderHomeHeader name={overview.data?.rider.name ?? 'Rider'} zone={overview.data?.zone ?? 'Locating'} online={online} onSwitchMode={switchMode} />
        </>
      }
    >
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, height: MAP_PEEK + radius.xl }, mapStyle]}>
        <ZoneMap zones={zones.data ?? []} you={RIDER_SPOT} summary={zoneMapSummary(zones.data ?? [])} namedZones style={{ flex: 1 }} />
      </Animated.View>
      <View
        style={{
          marginTop: MAP_PEEK,
          backgroundColor: colors.canvas,
          borderTopLeftRadius: radius.xl,
          borderTopRightRadius: radius.xl,
          borderTopWidth: 1,
          borderColor: colors.line,
          paddingHorizontal: layout.screenGutter,
          paddingTop: spacing.xl,
          flexGrow: 1,
        }}
      >
        <AsyncView state={overview} skeleton={<HomeSkeleton />}>
          {(data) => <Panel overview={data} zones={zones.data} />}
        </AsyncView>
      </View>
    </Screen>
  );
}

export function RiderHomeScreen() {
  return (
    <RiderHome />
  );
}
