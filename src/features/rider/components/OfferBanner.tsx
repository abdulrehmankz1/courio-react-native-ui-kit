import { router } from 'expo-router';
import { PackagePlus } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { Button, Icon, Text, useTheme } from '@/design-system';
import { useEntering, useExiting, useLoop } from '@/motion';
import { formatDistance, formatMoney, type RideRequest } from '@/services';

export function OfferBanner({ offer }: { offer: RideRequest }) {
  const { colors, spacing, radius } = useTheme();
  const entering = useEntering();
  const exiting = useExiting();
  const t = useLoop({ duration: 1600, reverse: true });
  const glow = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 1], [0.35, 1]) }));
  return (
    <Animated.View entering={entering(0, 'zoom')} exiting={exiting}>
      <View style={{ borderRadius: radius.lg, backgroundColor: colors.primarySoft, padding: spacing.lg, gap: spacing.md, overflow: 'hidden' }}>
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', inset: 0, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.primaryStrong }, glow]} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon icon={PackagePlus} color="primary" size="lg" />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="overline" color="primary" uppercase>
              New delivery request
            </Text>
            <Text variant="title2" tabular>
              {formatMoney(offer.fare)}
            </Text>
            <Text variant="subhead" color="textMuted" numberOfLines={1}>
              {`${formatDistance(offer.pickupDistanceKm)} to pickup · ${formatDistance(offer.distanceKm)} trip`}
            </Text>
          </View>
        </View>
        <Button label="Review request" size="md" onPress={() => router.push('/rider/request')} />
      </View>
    </Animated.View>
  );
}
