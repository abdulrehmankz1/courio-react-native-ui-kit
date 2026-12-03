import { BadgeCheck } from 'lucide-react-native';
import { router } from 'expo-router';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { MeAvatar } from '@/components';
import { AnimatedNumber, Card, IconLabel, Skeleton, SkeletonLine, Tag, TagSkeleton, Text, useTheme } from '@/design-system';
import type { User } from '@/services';

export type ProfileStats = { deliveries: number; points: number; tier: string };

export type ProfileHeroProps = { user: User; stats?: ProfileStats; scrollY: SharedValue<number> };

const AVATAR = 96;

const planLabel = { free: 'Free plan', plus: 'Courio Plus', business: 'Business' } as const;

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      {children}
      {/* Stretched so Android never shrink-wraps the label and clips its last glyph. */}
      <Text variant="footnote" color="textMuted" align="center" style={{ alignSelf: 'stretch' }}>
        {label}
      </Text>
    </View>
  );
}

export function ProfileHero({ user, stats, scrollY }: ProfileHeroProps) {
  const { colors, spacing } = useTheme();
  const hero = useAnimatedStyle(() => {
    const y = scrollY.value;
    return {
      opacity: interpolate(y, [0, 200], [1, 0.15], 'clamp'),
      transform: [{ translateY: interpolate(y, [-160, 0, 240], [-70, 0, 90], 'clamp') }, { scale: interpolate(y, [-160, 0], [1.12, 1], 'clamp') }],
    };
  });
  const avatarStyle = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(scrollY.value, [0, 160], [1, 0.78], 'clamp') }] }));

  return (
    <View style={{ gap: spacing.xl }}>
      <Animated.View style={[{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm }, hero]}>
        <Animated.View style={avatarStyle}>
          <MeAvatar name={user.name} size={AVATAR} ring />
        </Animated.View>
        <IconLabel label={user.name} trailingIcon={user.verified ? BadgeCheck : undefined} iconColor="primary" variant="title1" numberOfLines={2} justify="center" />
        <Text variant="callout" color="textMuted">
          {user.email}
        </Text>
        <View style={{ alignItems: 'center' }}>
          <Tag label={planLabel[user.plan]} tone="primary" variant="solid" />
        </View>
      </Animated.View>
      <Card variant="elevated" radius="xl" padding="lg" onPress={() => router.push('/wallet/rewards')} accessibilityLabel="Rewards summary">
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Stat label="Deliveries">{stats ? <AnimatedNumber value={stats.deliveries} variant="title2" /> : <Text variant="title2">-</Text>}</Stat>
          <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: colors.line }} />
          <Stat label="Points">{stats ? <AnimatedNumber value={stats.points} variant="title2" /> : <Text variant="title2">-</Text>}</Stat>
          <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: colors.line }} />
          <Stat label="Tier">{stats ? <Text variant="title2">{stats.tier}</Text> : <Text variant="title2">-</Text>}</Stat>
        </View>
      </Card>
    </View>
  );
}

// Loading twin: same avatar, name, email, plan tag and stats card.
export function ProfileHeroSkeleton() {
  const { colors, spacing } = useTheme();
  const stat = (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <SkeletonLine variant="title2" width={56} align="center" />
      <SkeletonLine variant="footnote" width={64} align="center" />
    </View>
  );
  return (
    <View style={{ gap: spacing.xl }} accessibilityLabel="Loading profile" accessibilityRole="progressbar">
      <View style={{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm }}>
        <Skeleton circle={AVATAR} />
        <SkeletonLine variant="title1" width="55%" align="center" />
        <SkeletonLine variant="callout" width="40%" align="center" />
        <TagSkeleton width={96} />
      </View>
      <Card variant="elevated" radius="xl" padding="lg">
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {stat}
          <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: colors.line }} />
          {stat}
          <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: colors.line }} />
          {stat}
        </View>
      </Card>
    </View>
  );
}
