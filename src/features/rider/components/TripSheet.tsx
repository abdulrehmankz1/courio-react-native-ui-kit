import { View } from 'react-native';

import { RouteStops } from '@/components';
import { BottomSheet, Divider, Tag, Text, useLtrRun, useTheme } from '@/design-system';
import { formatDate, formatDistance, formatDuration, formatMoney, type HistoryTrip } from '@/services';

import { tripTotal } from '../logic';

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text variant={strong ? 'bodyStrong' : 'body'} color={strong ? 'text' : 'textMuted'}>
        {label}
      </Text>
      <Text variant={strong ? 'bodyStrong' : 'body'} tabular>
        {value}
      </Text>
    </View>
  );
}

export function TripSheet({ trip, onClose }: { trip?: HistoryTrip; onClose: () => void }) {
  const { spacing } = useTheme();
  const ltr = useLtrRun();
  return (
    <BottomSheet visible={!!trip} onClose={onClose} snapPoints={['66%']} title={trip ? `Order ${ltr(trip.code)}` : undefined}>
      {trip ? (
        <View style={{ gap: spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="subhead" color="textMuted">
              {formatDate(trip.at, { weekday: true, time: true })}
            </Text>
            <Tag label={trip.status === 'delivered' ? 'Delivered' : 'Cancelled'} tone={trip.status === 'delivered' ? 'success' : 'danger'} />
          </View>
          <RouteStops from={trip.from} to={trip.to} fromCaption={trip.status === 'delivered' ? `${formatDistance(trip.distanceKm)} · ${formatDuration(trip.durationMin)}` : undefined} />
          <Divider />
          <View style={{ gap: spacing.sm }}>
            <Line label={trip.status === 'delivered' ? 'Delivery fare' : 'Cancellation pay'} value={formatMoney(trip.fare)} />
            {trip.tip.amount > 0 ? <Line label="Tip" value={formatMoney(trip.tip)} /> : null}
            {trip.incentive.amount > 0 ? <Line label="Incentive" value={formatMoney(trip.incentive)} /> : null}
            <Line label="You earned" value={formatMoney({ amount: tripTotal(trip), currency: trip.fare.currency })} strong />
          </View>
          {trip.note ? (
            <Text variant="footnote" color="textMuted">
              {trip.note}
            </Text>
          ) : null}
        </View>
      ) : null}
    </BottomSheet>
  );
}
