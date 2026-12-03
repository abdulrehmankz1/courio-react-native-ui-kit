import { router } from 'expo-router';
import { Package, Smartphone } from 'lucide-react-native';
import { useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Button, Screen, Text, useTheme } from '@/design-system';
import { AuthHeroRoute } from '@/illustrations';
import { StaggerItem } from '@/motion';

import { AuthBrand, useFloat } from './components/AuthHero';

export function WelcomeScreen() {
  const { colors, spacing, radius, layout, illustration } = useTheme();
  const float = useFloat(6, 0);
  const { width } = useWindowDimensions();
  const heroWidth = Math.min(width, layout.maxContentWidth) - layout.screenGutter * 2;

  return (
    <Screen
      background="hero"
      scroll
      footer={
        <>
          <StaggerItem index={3}>
            <Button label="Create an account" onPress={() => router.push('/signup')} />
          </StaggerItem>
          <StaggerItem index={4}>
            <Button label="Log in" variant="outline" onPress={() => router.push('/login')} />
          </StaggerItem>
          <StaggerItem index={5} style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button label="Use phone" variant="ghost" size="md" leftIcon={Smartphone} onPress={() => router.push('/phone')} style={{ flex: 1 }} />
            <Button label="Track a parcel" variant="ghost" size="md" leftIcon={Package} onPress={() => router.push('/track/guest')} style={{ flex: 1 }} />
          </StaggerItem>
        </>
      }
    >
      <StaggerItem index={0} style={{ paddingTop: spacing.xl }}>
        <AuthBrand />
      </StaggerItem>
      <View style={{ flex: 1, minHeight: 240, justifyContent: 'center', gap: spacing.xl, paddingBottom: spacing.sm }}>
        <Animated.View style={[{ borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.peach }, float.style]}>
          <AuthHeroRoute width={heroWidth} palette={illustration} accessibilityLabel="A scooter riding a route to a delivery pin" />
        </Animated.View>
        <View style={{ gap: spacing.md }}>
          <StaggerItem index={1}>
            <Text variant="display">Deliveries, without the waiting.</Text>
          </StaggerItem>
          <StaggerItem index={2}>
            <Text variant="body" color="textMuted">
              Book a courier in under a minute, follow them live, and pay in your own currency.
            </Text>
          </StaggerItem>
        </View>
      </View>
    </Screen>
  );
}
