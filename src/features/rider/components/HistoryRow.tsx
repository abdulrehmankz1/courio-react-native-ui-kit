import { PackageCheck, PackageX, Star } from 'lucide-react-native';
import { View } from 'react-native';

import { Card, Icon, IconLabel, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { formatDistance, formatDuration, formatMoney, formatTime, type HistoryTrip } from '@/services';

import { tripTotal } from '../logic';

export function HistoryRow({ trip, onPress }: { trip: HistoryTrip; onPress: () => void }) {
  const { colors, spacing, radius } = useTheme();
  const ok = trip.status === 'delivered';
  const total = { amount: tripTotal(trip), currency: trip.fare.currency };
  return (
    <Card variant="outlined" padding="md" onPress={onPress} accessibilityLabel={`${trip.from} to ${trip.to}, ${formatMoney(total)}, ${ok ? 'delivered' : 'cancelled'}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: ok ? colors.successSoft : colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon icon={ok ? PackageCheck : PackageX} color={ok ? 'success' : 'danger'} />
        </View>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text variant="bodyStrong" numberOfLines={1}>
            {trip.from}
          </Text>
          <Text variant="callout" color="textMuted" numberOfLines={1}>
            {`to ${trip.to}`}
          </Text>
          <Text variant="footnote" color="textSubtle" numberOfLines={1}>
            {ok ? `${formatTime(trip.at)} · ${formatDistance(trip.distanceKm)} · ${formatDuration(trip.durationMin)}` : `${formatTime(trip.at)} · Cancelled`}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: spacing.xxs }}>
          <Text variant="bodyStrong" tabular>
            {formatMoney(total)}
          </Text>
          {trip.rating ? (
            <IconLabel leading={<Icon icon={Star} size={12} color="warning" fill="warning" />} label={String(trip.rating)} variant="caption" color="textMuted" />
          ) : ok ? null : (
            <Text variant="caption" color="textSubtle">
              Cancellation fee
            </Text>
          )}
        </View>
      </View>
    </Card>
  );
}

export function HistoryRowSkeleton() {
  const { spacing, radius } = useTheme();
  return (
    <Card variant="outlined" padding="md">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Skeleton width={44} height={44} radius={radius.md} />
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <SkeletonLine variant="bodyStrong" width="60%" />
          <SkeletonLine variant="callout" width="50%" />
          <SkeletonLine variant="footnote" width="70%" />
        </View>
        <View style={{ alignItems: 'flex-end', gap: spacing.xxs }}>
          <SkeletonLine variant="bodyStrong" width={56} />
          <SkeletonLine variant="caption" width={28} />
        </View>
      </View>
    </Card>
  );
}
