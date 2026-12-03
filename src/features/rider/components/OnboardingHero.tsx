import { ShieldCheck } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { Icon, useTheme } from '@/design-system';
import { CityMap, ParcelBox, VehicleBike } from '@/illustrations';
import { useLoop } from '@/motion';

const SIZE = 248;

export function OnboardingHero() {
  const { colors, illustration, isDark, radius } = useTheme();
  const t = useLoop({ duration: 2600, reverse: true });
  const float = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(t.value, [0, 1], [0, -8]) }] }));
  return (
    <Animated.View accessible accessibilityRole="image" accessibilityLabel="A scooter riding a delivery route across the city" style={[{ width: SIZE, height: SIZE, alignSelf: 'center' }, float]}>
      <View style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2, overflow: 'hidden', backgroundColor: colors.peach, borderWidth: 1, borderColor: colors.line }}>
        <View style={{ position: 'absolute', left: -70, top: -250 }}>
          <CityMap variant={isDark ? 'dark' : 'light'} palette={illustration} showRoute showPins width={390} />
        </View>
      </View>
      <View style={{ position: 'absolute', left: SIZE / 2 - 64, bottom: 8 }}>
        <VehicleBike size={128} palette={illustration} />
      </View>
      <View style={{ position: 'absolute', right: -14, top: 18 }}>
        <ParcelBox variant="medium" size={84} palette={illustration} />
      </View>
      <View style={{ position: 'absolute', left: -6, top: 54, width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.successSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line }}>
        <Icon icon={ShieldCheck} color="success" />
      </View>
    </Animated.View>
  );
}
