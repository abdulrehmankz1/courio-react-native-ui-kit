import { router } from 'expo-router';
import { View } from 'react-native';

import { AsyncView } from '@/components';
import { Button, Card, Grid, ProgressRing, Screen, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { getAchievements, useService, type Achievement } from '@/services';

import { BadgeArt } from './components/BadgeArt';
import { BADGE_TILE, BadgeTile, BadgeTileSkeleton } from './components/BadgeTile';

const RING = 92;

function NextUp({ achievement: a }: { achievement: Achievement }) {
  const { spacing } = useTheme();
  return (
    <Card variant="peach" radius="xl" padding="lg" onPress={() => router.push(a.id === 'ac_referral' ? '/referral' : '/send')} accessibilityLabel={`Next badge: ${a.title}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <ProgressRing value={a.progress} size={RING} strokeWidth={6}>
          <BadgeArt id={a.id} icon={a.icon} unlocked={false} size={52} />
        </ProgressRing>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="overline" color="primaryDeep" uppercase>
            Next unlock
          </Text>
          <Text variant="title3">{a.title}</Text>
          <Text variant="subhead" color="textMuted">
            {a.description}. {Math.round(a.progress * 100)}% there.
          </Text>
        </View>
      </View>
    </Card>
  );
}

// Mirrors the loaded layout: count line, next-unlock card and the badge grid.
export function AchievementsSkeleton({ tiles = 9 }: { tiles?: number }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }} accessibilityLabel="Loading achievements" accessibilityRole="progressbar">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <SkeletonLine variant="numeric" width={28} />
        <View style={{ flex: 1 }}>
          <SkeletonLine variant="body" width="55%" />
        </View>
      </View>
      <Card variant="peach" radius="xl" padding="lg">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
          <Skeleton circle={RING} />
          <View style={{ flex: 1, gap: 2 }}>
            <SkeletonLine variant="overline" width="40%" />
            <SkeletonLine variant="title3" width="65%" />
            <SkeletonLine variant="subhead" lines={2} lastWidth="50%" />
          </View>
        </View>
      </Card>
      <Grid columns={BADGE_TILE.columns} gap={BADGE_TILE.gap} testID="achievements-grid-skeleton">
        {Array.from({ length: tiles }, (_, i) => (
          <BadgeTileSkeleton key={i} />
        ))}
      </Grid>
    </View>
  );
}

export function AchievementsScreen() {
  const { spacing } = useTheme();
  const state = useService(getAchievements, []);

  return (
    <Screen header={{ title: 'Achievements', variant: 'large', back: true }} gap="xl">
      <AsyncView state={state} skeleton={<AchievementsSkeleton />}>
        {(items: Achievement[]) => {
          const done = items.filter((a) => a.unlocked).length;
          const next = items.filter((a) => !a.unlocked).sort((a, b) => b.progress - a.progress)[0];
          const sorted = [...items].sort((a, b) => Number(b.unlocked) - Number(a.unlocked) || b.progress - a.progress);
          return (
            <>
              <StaggerItem index={0} style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm }}>
                <Text variant="numeric">{done}</Text>
                <Text variant="body" color="textMuted">
                  of {items.length} badges earned
                </Text>
              </StaggerItem>
              {next ? (
                <StaggerItem index={1}>
                  <NextUp achievement={next} />
                </StaggerItem>
              ) : null}
              <Grid columns={BADGE_TILE.columns} gap={BADGE_TILE.gap} testID="achievements-grid">
                {sorted.map((a, i) => (
                  <StaggerItem key={a.id} index={i + 2} style={{ flex: 1 }}>
                    <BadgeTile achievement={a} index={i} />
                  </StaggerItem>
                ))}
              </Grid>
              <Button label="Invite friends" variant="outline" onPress={() => router.push('/referral')} />
            </>
          );
        }}
      </AsyncView>
    </Screen>
  );
}
