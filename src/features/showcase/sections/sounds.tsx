import { Bell, Play, Square } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { sound, soundGroups, soundIds, sounds, useSound, type SoundGroup, type SoundId } from '@/audio';
import { Button, Tag, Text, toast, useTheme } from '@/design-system';
import { usePreferencesStore } from '@/store';

import { DemoRow } from '../components/DemoCard';
import type { ShowcaseEntry, ShowcaseSection } from '../types';

function SoundRow({ id }: { id: SoundId }) {
  const { spacing } = useTheme();
  const entry = sounds[id];
  const loop = 'loop' in entry;
  const player = useSound(id);
  const [playing, setPlaying] = useState(false);
  const press = () => {
    if (loop && playing) player.stop();
    else player.play({ preview: true, loop });
    if (loop) setPlaying((p) => !p);
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{entry.label}</Text>
        <Text variant="footnote" color="textMuted">
          {entry.use}
        </Text>
      </View>
      <Button label={playing ? 'Stop' : 'Play'} leftIcon={playing ? Square : Play} size="sm" variant="secondary" fullWidth={false} accessibilityLabel={`${playing ? 'Stop' : 'Play'} ${entry.label}`} onPress={press} />
    </View>
  );
}

function groupDemo(group: SoundGroup) {
  return function SoundGroupDemo() {
    const { spacing } = useTheme();
    const enabled = usePreferencesStore((s) => s.soundsEnabled && s.volume > 0);
    return (
      <View style={{ gap: spacing.md }}>
        {enabled ? null : <Tag label="Sounds are off in Settings" tone="warning" />}
        {soundIds
          .filter((id) => sounds[id].group === group)
          .map((id) => (
            <SoundRow key={id} id={id} />
          ))}
      </View>
    );
  };
}

function NotifyToast() {
  return (
    <DemoRow>
      <Button label="Notification toast" leftIcon={Bell} size="sm" variant="secondary" fullWidth={false} onPress={() => toast.notify('Marco is 2 minutes away', 'Your parcel is almost there.')} />
      <Button label="Stop all" size="sm" variant="outline" fullWidth={false} onPress={sound.stopAll} />
    </DemoRow>
  );
}

const entries: ShowcaseEntry[] = [
  ...soundGroups.map((g) => ({ id: `sounds-${g.id}`, title: g.title, Demo: groupDemo(g.id) })),
  { id: 'sounds-toast', title: 'toast.notify', note: 'In-app notification: info toast plus the notify sound.', Demo: NotifyToast },
];

export const soundsSection: ShowcaseSection = {
  id: 'sounds',
  title: 'Sounds',
  subtitle: 'Audition every cue from @/audio. They follow Settings > Sounds.',
  entries,
};
