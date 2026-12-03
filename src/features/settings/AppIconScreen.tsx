import { LinearGradient } from 'expo-linear-gradient';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Icon, PressableScale, Screen, Text, toast, useTheme } from '@/design-system';
import { Logo } from '@/illustrations';
import { palette } from '@/illustrations/palette';
import { StaggerItem, useSpringValue } from '@/motion';
import { usePreferencesStore } from '@/store';

import { appIcons, type AppIconOption } from './data';

const SIZE = 88;

function IconArt({ option, size }: { option: AppIconOption; size: number }) {
  const { colors, radius } = useTheme();
  return (
    <LinearGradient colors={option.background} style={{ width: size, height: size, borderRadius: radius.xl * (size / 92), alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line, overflow: 'hidden' }}>
      <Logo size={size * 0.62} palette={{ ...palette, ...option.mark }} />
    </LinearGradient>
  );
}

function IconTile({ option, selected, onPress }: { option: AppIconOption; selected: boolean; onPress: () => void }) {
  const { colors, radius, spacing } = useTheme();
  const t = useSpringValue(selected ? 1 : 0, 'bouncy');
  const ring = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ scale: 0.9 + t.value * 0.1 }] }));
  const badge = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ scale: t.value }] }));
  return (
    <PressableScale radius={radius.xl} onPress={onPress} haptic="selection" scaleTo={0.94} style={{ flex: 1, alignItems: 'center' }} accessibilityRole="radio" accessibilityState={{ selected }} accessibilityLabel={`${option.label} app icon`}>
      <View style={{ alignItems: 'center', gap: spacing.sm }}>
        <View style={{ width: SIZE + 14, height: SIZE + 14, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={[{ position: 'absolute', width: SIZE + 14, height: SIZE + 14, borderRadius: radius.xl + 6, borderWidth: 2.5, borderColor: colors.primaryStrong }, ring]} />
          <IconArt option={option} size={SIZE} />
          <Animated.View style={[{ position: 'absolute', end: 0, top: 0, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.primaryFill, alignItems: 'center', justifyContent: 'center' }, badge]}>
            <Icon icon={Check} size={14} color="onPrimary" strokeWidth={3.5} />
          </Animated.View>
        </View>
        <Text variant="callout" weight={selected ? 'bold' : 'medium'} color={selected ? 'text' : 'textMuted'}>
          {option.label}
        </Text>
      </View>
    </PressableScale>
  );
}

export function AppIconScreen() {
  const { spacing, colors, radius } = useTheme();
  const appIcon = usePreferencesStore((s) => s.appIcon);
  const setAppIcon = usePreferencesStore((s) => s.setAppIcon);
  const rows = [appIcons.slice(0, 3), appIcons.slice(3)];

  return (
    <Screen header={{ title: 'App icon', variant: 'large', back: true }} gap="xl">
      <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl, borderRadius: radius.xl, backgroundColor: colors.sunken }}>
        <IconArt option={appIcons.find((o) => o.id === appIcon) ?? appIcons[0]} size={64} />
        <Text variant="footnote" weight="semibold">
          Courio
        </Text>
        <Text variant="caption" color="textMuted">
          How it looks on your home screen
        </Text>
      </View>
      <View accessibilityRole="radiogroup" style={{ gap: spacing.xl }}>
        {rows.map((row, ri) => (
          <View key={ri} style={{ flexDirection: 'row' }}>
            {row.map((option, ci) => (
              <StaggerItem key={option.id} index={ri * 3 + ci} style={{ flex: 1 }}>
                <IconTile
                  option={option}
                  selected={appIcon === option.id}
                  onPress={() => {
                    setAppIcon(option.id);
                    toast.show({ title: `${option.label} icon selected`, message: 'The home-screen icon swap needs a development build.', tone: 'success' });
                  }}
                />
              </StaggerItem>
            ))}
          </View>
        ))}
      </View>
      <Text variant="footnote" color="textSubtle" align="center">
        Icon artwork stays the same in light and dark mode.
      </Text>
    </Screen>
  );
}
