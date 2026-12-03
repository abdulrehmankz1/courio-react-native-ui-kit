import { Star } from 'lucide-react-native';
import { View } from 'react-native';

import { Card, Icon, SkeletonLine, Tag, TagSkeleton, Text, useTheme } from '@/design-system';
import { formatRelative, type RiderReview } from '@/services';


export function ReviewCard({ review }: { review: RiderReview }) {
  const { spacing } = useTheme();
  return (
    <Card variant="outlined" padding="md" style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="bodyStrong">{review.customer}</Text>
        <View accessible accessibilityLabel={`${review.rating} out of 5 stars`} style={{ flexDirection: 'row', gap: 2 }}>
          {Array.from({ length: 5 }, (_, i) => (
            <Icon key={i} icon={Star} size="sm" color={i < review.rating ? 'warning' : 'textSubtle'} fill={i < review.rating ? 'warning' : undefined} />
          ))}
        </View>
      </View>
      <Text variant="body" color="textMuted">
        {review.text}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm }}>
        {review.tags.map((t) => (
          <Tag key={t} label={t} tone="neutral" />
        ))}
        <Text variant="footnote" color="textSubtle">
          {formatRelative(review.at)}
        </Text>
      </View>
    </Card>
  );
}

export function ReviewCardSkeleton() {
  const { spacing } = useTheme();
  return (
    <Card variant="outlined" padding="md" style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <SkeletonLine variant="bodyStrong" width={110} />
        <SkeletonLine variant="subhead" width={88} />
      </View>
      <SkeletonLine variant="body" lines={2} lastWidth="70%" />
      <TagSkeleton width={84} />
    </Card>
  );
}
