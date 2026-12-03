import { Lock } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Shine } from '@/components';
import { Icon, PressableScale, ProgressBar, Skeleton, SkeletonLine, spacing, Text, toast, useTheme } from '@/design-system';
import { formatDate, type Achievement } from '@/services';

import { BadgeArt } from './BadgeArt';

export type BadgeTileProps = { achievement: Achievement; index: number };

// Shared by the tile and its skeleton so loading and loaded tiles have the same box.
export const BADGE_TILE = { columns: 3, gap: 'xs', art: 76, frame: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg, paddingHorizontal: spacing.sm } } as const;

export function BadgeTile({ achievement: a, index }: BadgeTileProps) {
  const { radius } = useTheme();
  const [plays, setPlays] = useState(0);
  const onPress = () => {
    if (a.unlocked) setPlays((n) => n + 1);
    else toast.info(a.title, `${Math.round(a.progress * 100)}% there. ${a.description}.`);
  };
  return (
    <PressableScale radius={radius.lg} onPress={onPress} style={{ flex: 1 }} accessibilityLabel={`${a.title}, ${a.unlocked ? 'unlocked' : `${Math.round(a.progress * 100)} percent`}. ${a.description}`}>
      <View style={BADGE_TILE.frame}>
        <Shine play={plays} delay={300 + index * 120} disabled={!a.unlocked} style={{ borderRadius: radius.md }}>
          <BadgeArt id={a.id} icon={a.icon} unlocked={a.unlocked} size={BADGE_TILE.art} />
        </Shine>
        <Text variant="callout" weight="bold" align="center" numberOfLines={2}>
          {a.title}
        </Text>
        {a.unlocked && a.unlockedAt ? (
          <Text variant="caption" color="textMuted" align="center">
            {formatDate(a.unlockedAt, { year: true })}
          </Text>
        ) : (
          <View style={{ alignSelf: 'stretch', gap: spacing.xs, flexDirection: 'row', alignItems: 'center' }}>
            <Icon icon={Lock} size={12} color="textSubtle" />
            <View style={{ flex: 1 }}>
              <ProgressBar value={a.progress} height={5} accessibilityLabel={`${a.title} progress`} />
            </View>
          </View>
        )}
      </View>
    </PressableScale>
  );
}

export function BadgeTileSkeleton() {
  return (
    <View style={BADGE_TILE.frame} testID="badge-tile-skeleton">
      <Skeleton circle={BADGE_TILE.art} />
      <SkeletonLine variant="callout" width="80%" align="center" />
      <SkeletonLine variant="caption" width="55%" align="center" />
    </View>
  );
}
