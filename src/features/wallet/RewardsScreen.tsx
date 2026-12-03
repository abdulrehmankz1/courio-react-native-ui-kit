import { Gift } from 'lucide-react-native';
import { View } from 'react-native';

import { AsyncView, SectionHeader } from '@/components';
import { AnimatedNumber, Button, Card, Icon, ListGroup, ListRow, ListRowSkeleton, ProgressBar, ProgressRing, Screen, Skeleton, SkeletonLine, Tag, TagSkeleton, Text, toast, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { formatDate, formatNumber, getRewards, getTransactions, redeemReward, useService, type RewardsOverview } from '@/services';
import { useCurrency } from '@/store';

import { pointsHistory } from './rewards-history';

const HERO_RING = 132;

function Hero({ data }: { data: RewardsOverview }) {
  const { spacing } = useTheme();
  const toNext = data.nextTier ? data.nextTier.minPoints - data.points : 0;
  return (
    <Card variant="peach" padding="xl" radius="xl">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xl }}>
        <ProgressRing value={data.progress} size={HERO_RING} strokeWidth={12} accessibilityLabel={`${Math.round(data.progress * 100)} percent to ${data.nextTier?.name ?? 'top tier'}`}>
          <AnimatedNumber value={data.points} variant="title1" />
          <Text variant="caption" color="textMuted">
            points
          </Text>
        </ProgressRing>
        <View style={{ flex: 1, gap: spacing.sm }}>
          <Tag label={`${data.tier.name} tier`} tone="primary" variant="solid" />
          {data.nextTier ? (
            <Text variant="bodyStrong">
              {formatNumber(toNext)} points to {data.nextTier.name}
            </Text>
          ) : (
            <Text variant="bodyStrong">You are at the top tier</Text>
          )}
          <Text variant="footnote" color="textMuted">
            {data.tier.perks.join(' · ')}
          </Text>
        </View>
      </View>
    </Card>
  );
}

function TierLadder({ data }: { data: RewardsOverview }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      {data.tiers.map((t) => {
        const reached = data.points >= t.minPoints;
        const current = t.id === data.tier.id;
        const next = t.id === data.nextTier?.id;
        return (
          <View key={t.id} style={{ gap: spacing.xs }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text variant="bodyStrong" color={reached ? 'text' : 'textSubtle'}>
                {t.name}
                {current ? '  ·  You are here' : ''}
              </Text>
              <Text variant="footnote" color="textMuted" tabular>
                {formatNumber(t.minPoints)}+
              </Text>
            </View>
            <ProgressBar value={reached ? 1 : next ? data.progress : 0} tone={reached ? 'primary' : 'neutral'} height={6} accessibilityLabel={`${t.name} tier progress`} />
          </View>
        );
      })}
    </View>
  );
}

// Loading twin of the hero, tier ladder and redeem list.
function RewardsSkeleton({ tiers = 4, rewards = 4 }: { tiers?: number; rewards?: number }) {
  const { spacing } = useTheme();
  return (
    <>
      <Card variant="peach" padding="xl" radius="xl">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xl }}>
          <Skeleton circle={HERO_RING} />
          <View style={{ flex: 1, gap: spacing.sm }}>
            <TagSkeleton width={96} />
            <SkeletonLine variant="bodyStrong" width="85%" />
            <SkeletonLine variant="footnote" lines={2} />
          </View>
        </View>
      </Card>
      <View style={{ gap: spacing.md }}>
        <SectionHeader title="Tiers" subtitle="Earn points on every delivery" />
        <View style={{ gap: spacing.md }}>
          {Array.from({ length: tiers }, (_, i) => (
            <View key={i} style={{ gap: spacing.xs }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <SkeletonLine variant="bodyStrong" width={110} />
                <SkeletonLine variant="footnote" width={48} />
              </View>
              <Skeleton height={6} radius="pill" />
            </View>
          ))}
        </View>
      </View>
      <View style={{ gap: spacing.md }}>
        <View style={{ gap: 2 }}>
          <SkeletonLine variant="title3" width={90} />
          <SkeletonLine variant="subhead" width={170} />
        </View>
        <ListGroup>
          {Array.from({ length: rewards }, (_, i) => (
            <ListRowSkeleton key={i} trailing="button" subtitleLines={2} />
          ))}
        </ListGroup>
      </View>
    </>
  );
}

export function RewardsScreen() {
  const { spacing } = useTheme();
  const currency = useCurrency();
  const rewards = useService(() => getRewards(currency), [currency]);
  const txs = useService(getTransactions);
  const redeem = async (id: string, title: string) => {
    try {
      const points = await redeemReward(id);
      rewards.refetch();
      toast.success('Reward redeemed', `${title}. ${formatNumber(points)} points left.`);
    } catch (e) {
      toast.error('Couldn’t redeem', e instanceof Error ? e.message : undefined);
    }
  };

  return (
    <Screen header={{ title: 'Rewards', variant: 'large' }} gap="xxl" refreshing={rewards.loading && rewards.data !== undefined} onRefresh={rewards.refetch}>
      <AsyncView state={rewards} skeleton={<RewardsSkeleton />}>
        {(data) => (
          <>
            <StaggerItem>
              <Hero data={data} />
            </StaggerItem>
            <StaggerItem index={1} style={{ gap: spacing.md }}>
              <SectionHeader title="Tiers" subtitle="Earn points on every delivery" />
              <TierLadder data={data} />
            </StaggerItem>
            <StaggerItem index={2} style={{ gap: spacing.md }}>
              <SectionHeader title="Redeem" subtitle={`${formatNumber(data.points)} points available`} />
              <ListGroup>
                {data.rewards.map((r) => {
                  const affordable = data.points >= r.cost;
                  return (
                    <ListRow
                      key={r.id}
                      title={r.title}
                      subtitle={r.expiresAt ? `${r.description} Ends ${formatDate(r.expiresAt)}` : r.description}
                      left={
                        <View style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                          <Icon icon={Gift} size="md" color={affordable ? 'primary' : 'textSubtle'} />
                        </View>
                      }
                      right={<Button label={`${formatNumber(r.cost)} pts`} size="sm" fullWidth={false} variant={affordable ? 'secondary' : 'outline'} disabled={!affordable} onPress={() => void redeem(r.id, r.title)} />}
                    />
                  );
                })}
              </ListGroup>
            </StaggerItem>
          </>
        )}
      </AsyncView>
      <View style={{ gap: spacing.md }}>
        <SectionHeader title="Points history" />
        <AsyncView state={txs} skeleton={<ListGroup>{[0, 1, 2, 3].map((i) => <ListRowSkeleton key={i} icon={false} value />)}</ListGroup>} isEmpty={(t) => pointsHistory(t).length === 0} empty={{ title: 'No points yet', message: 'Complete a delivery to start earning.' }}>
          {(list) => (
            <ListGroup>
              {pointsHistory(list).map((h) => (
                <ListRow key={h.id} title={h.title} subtitle={formatDate(h.at, { year: false })} right={<Text variant="bodyStrong" color="success" tabular>{`+${formatNumber(h.points)}`}</Text>} />
              ))}
            </ListGroup>
          )}
        </AsyncView>
      </View>
    </Screen>
  );
}
