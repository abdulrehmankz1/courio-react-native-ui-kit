import { useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useTheme } from '@/design-system';
import { AuthHeroRoute, LogoLockup } from '@/illustrations';
import { durations, useLoop } from '@/motion';

export function useFloat(amplitude = 8, tilt = 1.2) {
  const t = useLoop({ duration: durations.ambient * 1.6, reverse: true });
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -t.value * amplitude }, { rotate: `${(t.value - 0.5) * tilt}deg` }] }));
  return { t, style };
}

export function AuthBrand() {
  const { illustration } = useTheme();
  return <LogoLockup width={132} palette={illustration} />;
}

export function AuthHeroArt() {
  const { illustration, layout } = useTheme();
  const { width: screen } = useWindowDimensions();
  const float = useFloat(4, 0);
  const width = Math.min(screen, layout.maxContentWidth);
  return (
    <View style={{ alignSelf: 'center', marginHorizontal: -layout.screenGutter, marginBottom: -(width * 40) / 360 }}>
      <Animated.View style={float.style}>
        <AuthHeroRoute width={width} palette={illustration} accessibilityLabel="A scooter on a route to a delivery pin" />
      </Animated.View>
    </View>
  );
}
