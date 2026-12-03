import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';

import { demandColor, demandLabel } from '@/components';
import { Card, Icon, Text, useTheme } from '@/design-system';
import { HeatZone } from '@/illustrations';
import { formatDistance, formatNumber, type Zone } from '@/services';

import { zoneDistanceKm } from '../logic';

export function DemandHint({ zone }: { zone: Zone }) {
  const { colors, spacing, illustration } = useTheme();
  return (
    <Card variant="outlined" onPress={() => router.push('/rider/zones')} accessibilityLabel={`${zone.name} demand is ${demandLabel[zone.demand]}. Open demand zones`} padding="md">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
          <HeatZone size={72} color={demandColor(zone.demand, colors)} palette={illustration} />
        </View>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text variant="headline" numberOfLines={1}>
            {zone.name} is {zone.demand === 'surge' ? 'surging' : demandLabel[zone.demand].toLowerCase()}
          </Text>
          <Text variant="subhead" color="textMuted" numberOfLines={2}>
            {`×${formatNumber(zone.multiplier, 2)} fares · ${formatDistance(zoneDistanceKm(zone))} away · ${zone.activeRequests} open requests`}
          </Text>
        </View>
        <Icon icon={ChevronRight} color="textSubtle" />
      </View>
    </Card>
  );
}
