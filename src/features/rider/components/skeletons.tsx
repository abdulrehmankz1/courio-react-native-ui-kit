import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Card, Skeleton, SkeletonLine, useTheme, type TypographyVariant } from '@/design-system';

// Overline, hero number and caption stacked like the balance blocks on payout and earnings.
export function AmountSkeleton({ value = 'display', width = 200, label = 'overline', caption = 'subhead' }: { value?: TypographyVariant; width?: number; label?: TypographyVariant; caption?: TypographyVariant | false }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <SkeletonLine variant={label} width={120} />
      <SkeletonLine variant={value} width={width} />
      {caption ? <SkeletonLine variant={caption} width="75%" /> : null}
    </View>
  );
}

// 44px tile, headline + subhead, inside an outlined md card: the shape of PayoutMethodCard and DocumentRow.
export function TileCardSkeleton({ trailing }: { trailing?: ReactNode }) {
  const { spacing, radius } = useTheme();
  return (
    <Card variant="outlined" padding="md">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Skeleton width={44} height={44} radius={radius.md} />
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <SkeletonLine variant="headline" width="65%" />
          <SkeletonLine variant="subhead" width="45%" />
        </View>
        {trailing}
      </View>
    </Card>
  );
}
