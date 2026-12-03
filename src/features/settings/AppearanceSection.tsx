import { router } from 'expo-router';
import { Palette } from 'lucide-react-native';
import { View } from 'react-native';

import { PresetSwatches, SunMoonSwitch } from '@/components';
import { Button, Card, Switch, Text, useTheme, useThemePreference } from '@/design-system';

// One appearance control: the sun/moon switch picks light or dark, the swatches pick the preset.
export function AppearanceSection() {
  const { spacing } = useTheme();
  const { preference, setPreference, scheme } = useThemePreference();
  const followsSystem = preference === 'system';

  return (
    <Card variant="elevated" radius="xl" padding="lg" style={{ gap: spacing.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <Text variant="title3">Appearance</Text>
          <Text variant="subhead" color="textMuted">
            {followsSystem ? `Following your phone, ${scheme} right now.` : `${scheme === 'dark' ? 'Dark' : 'Light'} mode. Pick a theme below.`}
          </Text>
        </View>
        <SunMoonSwitch dark={scheme === 'dark'} onChange={(dark) => setPreference(dark ? 'dark' : 'light')} />
      </View>
      <PresetSwatches />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong">Match system</Text>
          <Text variant="footnote" color="textMuted">
            Switch with your phone’s light and dark setting.
          </Text>
        </View>
        <Switch label="Match system appearance" value={followsSystem} onValueChange={(on) => setPreference(on ? 'system' : scheme)} />
      </View>
      <Button label="Theme playground" variant="secondary" leftIcon={Palette} onPress={() => router.push('/settings/playground')} accessibilityHint="Try your own brand colour on real components" />
    </Card>
  );
}
