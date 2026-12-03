import { View } from 'react-native';

import { PresetSwatches, SunMoonSwitch } from '@/components';
import { Chip, HScroll, useTheme, useThemePreference } from '@/design-system';

import type { ShowcaseSection } from '../types';

export type ShowcaseBarProps = { sections: readonly ShowcaseSection[]; active: string; onJump: (id: string) => void };

export function ShowcaseBar({ sections, active, onJump }: ShowcaseBarProps) {
  const { colors, spacing, layout } = useTheme();
  const { scheme, setPreference } = useThemePreference();
  return (
    <View style={{ backgroundColor: colors.canvas, borderBottomWidth: 1, borderBottomColor: colors.line, paddingTop: spacing.sm, paddingBottom: spacing.md, gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: layout.screenGutter }}>
        <View style={{ flex: 1 }}>
          <PresetSwatches />
        </View>
        <SunMoonSwitch dark={scheme === 'dark'} onChange={(dark) => setPreference(dark ? 'dark' : 'light')} />
      </View>
      <HScroll bleed={false} activeIndex={sections.findIndex((s) => s.id === active)} contentContainerStyle={{ paddingHorizontal: layout.screenGutter }}>
        {sections.map((s) => (
          <Chip key={s.id} label={s.title} size="sm" selected={s.id === active} onPress={() => onJump(s.id)} />
        ))}
      </HScroll>
    </View>
  );
}
