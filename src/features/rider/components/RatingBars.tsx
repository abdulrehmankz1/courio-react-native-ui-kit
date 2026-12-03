import { Star } from 'lucide-react-native';
import { View } from 'react-native';

import { ProgressBar, Skeleton, SkeletonLine, Text, useTheme, IconLabel } from '@/design-system';

import { formatShare, ratingRowLabel } from '../logic';

export function RatingBars({ distribution }: { distribution: readonly number[] }) {
  const { spacing } = useTheme();
  const rows = distribution.map((share, i) => ({ stars: i + 1, share })).reverse();
  return (
    <View style={{ gap: spacing.sm, flex: 1 }}>
      {rows.map((r) => (
        <View key={r.stars} accessible accessibilityLabel={ratingRowLabel(r.stars, r.share)} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <IconLabel label={r.stars} trailingIcon={Star} iconColor="warning" variant="caption" color="textMuted" tabular />
          <View style={{ flex: 1 }}>
            <ProgressBar value={r.share} tone="warning" height={6} />
          </View>
          <Text variant="caption" color="textMuted" tabular style={{ width: 36, textAlign: 'right' }}>
            {formatShare(r.share)}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function RatingBarsSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm, flex: 1 }}>
      {Array.from({ length: 5 }, (_, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View style={{ width: 24 }}>
            <SkeletonLine variant="caption" />
          </View>
          <Skeleton height={6} radius="pill" style={{ flex: 1 }} />
          <View style={{ width: 36 }}>
            <SkeletonLine variant="caption" />
          </View>
        </View>
      ))}
    </View>
  );
}
