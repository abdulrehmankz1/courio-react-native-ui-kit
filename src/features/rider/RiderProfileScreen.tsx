import { router } from 'expo-router';
import { CalendarClock, Car, CircleCheck, FileCheck2, Landmark, Languages, Package, Repeat, Settings, Star } from 'lucide-react-native';
import { View } from 'react-native';

import { AsyncScreen, SectionHeader } from '@/components';
import { AnimatedNumber, Avatar, Card, layout, ListGroup, ListRow, Screen, Skeleton, SkeletonLine, Tag, TagSkeleton, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { formatDate, formatNumber, formatPercent, getRiderOverview, getRiderReviews, useService, type RiderOverview } from '@/services';
import { useRoleStore } from '@/store';

import { RatingBars, RatingBarsSkeleton } from './components/RatingBars';
import { ReviewCard, ReviewCardSkeleton } from './components/ReviewCard';
import { StatStrip, StatStripSkeleton } from './components/StatStrip';

type Loaded = { overview: RiderOverview } & Awaited<ReturnType<typeof getRiderReviews>>;

const load = async (): Promise<Loaded> => {
  const [overview, reviews] = await Promise.all([getRiderOverview(), getRiderReviews()]);
  return { overview, ...reviews };
};

// Mirrors ProfileBody: identity, rating card, stats and the first reviews.
function ProfileSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }}>
      <View style={{ alignItems: 'center', gap: spacing.sm }}>
        <Skeleton circle={layout.avatarSize.xl} />
        <SkeletonLine variant="title1" width="50%" align="center" />
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <TagSkeleton width={72} />
          <TagSkeleton width={140} />
        </View>
      </View>
      <Card variant="outlined" style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xl }}>
        <View style={{ alignItems: 'center', gap: spacing.xs, width: 72 }}>
          <SkeletonLine variant="numeric" width={64} align="center" />
          <SkeletonLine variant="footnote" width={64} align="center" />
        </View>
        <RatingBarsSkeleton />
      </Card>
      <StatStripSkeleton />
      <View style={{ gap: spacing.md }}>
        <View style={{ gap: 2 }}>
          <SkeletonLine variant="title3" width="55%" />
          <SkeletonLine variant="subhead" width="30%" />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <TagSkeleton width={96} />
          <TagSkeleton width={110} />
        </View>
        <ReviewCardSkeleton />
        <ReviewCardSkeleton />
      </View>
    </View>
  );
}

function ProfileBody({ data }: { data: Loaded }) {
  const { spacing } = useTheme();
  const setRole = useRoleStore((s) => s.setRole);
  const online = useRoleStore((s) => s.riderOnline);
  const { rider } = data.overview;
  const { summary } = data;

  return (
    <Screen header={{ title: 'Rider profile', back: true }} gap="xl">
      <StaggerItem index={0} style={{ alignItems: 'center', gap: spacing.sm }}>
        <Avatar name={rider.name} size="xl" ring status={online ? 'online' : 'offline'} />
        <Text variant="title1">{rider.name}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm }}>
          <Tag label={data.overview.stats.level} tone="warning" icon={Star} />
          <Tag label={`${rider.city} · since ${formatDate(rider.joinedAt, { year: true }).split(' ').slice(1).join(' ')}`} tone="neutral" />
        </View>
      </StaggerItem>
      <StaggerItem index={1}>
        <Card variant="outlined" style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xl }}>
          <View style={{ alignItems: 'center', gap: spacing.xs }}>
            <AnimatedNumber value={summary.average} decimals={2} variant="numeric" />
            <Text variant="footnote" color="textMuted">{`${formatNumber(summary.count)} ratings`}</Text>
          </View>
          <RatingBars distribution={summary.distribution} />
        </Card>
      </StaggerItem>
      <StaggerItem index={2}>
        <StatStrip
          items={[
            { icon: Package, label: 'Trips', value: formatNumber(rider.trips) },
            { icon: CircleCheck, label: 'Acceptance', value: formatPercent(data.overview.stats.acceptanceRate) },
            { icon: Languages, label: 'Languages', value: String(rider.languages.length) },
          ]}
        />
      </StaggerItem>
      <View style={{ gap: spacing.md }}>
        <SectionHeader title="What customers say" subtitle="Most mentioned" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {summary.praise.map((p) => (
            <Tag key={p.label} label={`${p.label} · ${formatNumber(p.count)}`} tone="primary" />
          ))}
        </View>
        {data.reviews.map((r, i) => (
          <StaggerItem key={r.id} index={i + 3}>
            <ReviewCard review={r} />
          </StaggerItem>
        ))}
      </View>
      <ListGroup title="Manage">
        <ListRow title="Vehicle" icon={Car} chevron onPress={() => router.push('/rider/vehicle')} />
        <ListRow title="Documents" icon={FileCheck2} chevron onPress={() => router.push('/rider/documents')} />
        <ListRow title="Shifts" icon={CalendarClock} chevron onPress={() => router.push('/rider/shifts')} />
        <ListRow title="Cash out" icon={Landmark} chevron onPress={() => router.push('/rider/payout')} />
        <ListRow title="Settings" icon={Settings} chevron onPress={() => router.push('/settings')} />
        <ListRow
          title="Switch to customer mode"
          icon={Repeat}
          chevron
          onPress={() => {
            setRole('customer');
            router.replace('/home');
          }}
        />
      </ListGroup>
    </Screen>
  );
}

export function RiderProfileScreen() {
  const state = useService(load, []);
  return (
    <AsyncScreen state={state} header={{ title: 'Rider profile', back: true }} skeleton={<ProfileSkeleton />}>
      {(data) => <ProfileBody data={data} />}
    </AsyncScreen>
  );
}
