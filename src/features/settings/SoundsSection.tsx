import { MousePointerClick, Music, Play, Volume1, Volume2, VolumeX } from 'lucide-react-native';
import { View } from 'react-native';

import { sound } from '@/audio';
import { RangeSlider, SettingsGroup, SettingsRow } from '@/components';
import { IconLabel, opacity, Text, useTheme } from '@/design-system';
import { usePreferencesStore } from '@/store';

const percent = (v: number) => `${v}%`;

export function SoundsSection() {
  const { spacing } = useTheme();
  const enabled = usePreferencesStore((s) => s.soundsEnabled);
  const volume = usePreferencesStore((s) => s.volume);
  const tapSounds = usePreferencesStore((s) => s.tapSounds);
  const launchSound = usePreferencesStore((s) => s.launchSound);
  const { setSoundsEnabled, setVolume, setTapSounds, setLaunchSound } = usePreferencesStore.getState();
  const level = Math.round(volume * 100);

  return (
    <SettingsGroup title="Sounds" footer="Short cues for deliveries, messages and alerts. They follow the silent switch and never stop your music.">
      <SettingsRow type="toggle" title="Sounds" icon={enabled ? Volume2 : VolumeX} value={enabled} onValueChange={setSoundsEnabled} />
      <View
        accessibilityState={{ disabled: !enabled }}
        style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm, gap: spacing.xs, opacity: enabled ? 1 : opacity.disabled, pointerEvents: enabled ? 'auto' : 'none' }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
          <IconLabel icon={Volume1} iconColor="textMuted" label="Volume" variant="body" gap="md" />
          <Text variant="callout" color="textMuted" tabular>
            {percent(level)}
          </Text>
        </View>
        <RangeSlider value={level} onChange={(v) => setVolume(v / 100)} min={0} max={100} step={5} label="Sound volume" format={percent} />
      </View>
      <SettingsRow type="toggle" title="Tap sounds" subtitle="Soft ticks on switches and selections" icon={MousePointerClick} value={tapSounds} onValueChange={setTapSounds} />
      <SettingsRow type="toggle" title="Launch sound" subtitle="Plays once when Courio starts" icon={Music} value={launchSound} onValueChange={setLaunchSound} />
      <SettingsRow type="link" title="Play sample" subtitle={enabled ? undefined : 'Turn on sounds to hear it'} icon={Play} onPress={() => sound.play('success', { preview: true })} />
    </SettingsGroup>
  );
}
