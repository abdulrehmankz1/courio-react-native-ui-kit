import { Navigation } from 'lucide-react-native';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { demandLabel } from '@/components';
import { Button, Card, Tag, Text, useTheme, type Tone } from '@/design-system';
import { useEntering, useExiting } from '@/motion';
import { formatDistance, formatNumber, type Zone, type ZoneDemand } from '@/services';

import { zoneDistanceKm } from '../logic';

const TONE: Record<ZoneDemand, Tone> = { low: 'info', medium: 'warning', high: 'primary', surge: 'danger' };

export function ZoneDetail({ zone, onHeadThere }: { zone: Zone; onHeadThere: () => void }) {
  const { spacing } = useTheme();
  const entering = useEntering();
  const exiting = useExiting();
  return (
    <Animated.View key={zone.id} entering={entering(0, 'fadeUp')} exiting={exiting}>
      <Card style={{ gap: spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Text variant="title2" numberOfLines={1}>
              {zone.name}
            </Text>
            <Text variant="subhead" color="textMuted">
              {`${formatDistance(zoneDistanceKm(zone))} from you`}
            </Text>
          </View>
          <Tag label={demandLabel[zone.demand]} tone={TONE[zone.demand]} variant="solid" />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.xxl }}>
          <View>
            <Text variant="title1" tabular>{`×${formatNumber(zone.multiplier, 2)}`}</Text>
            <Text variant="footnote" color="textMuted">
              Fare boost
            </Text>
          </View>
          <View>
            <Text variant="title1" tabular>
              {zone.activeRequests}
            </Text>
            <Text variant="footnote" color="textMuted">
              Open requests
            </Text>
          </View>
        </View>
        <Button label={`Head to ${zone.name}`} leftIcon={Navigation} onPress={onHeadThere} />
      </Card>
    </Animated.View>
  );
}
