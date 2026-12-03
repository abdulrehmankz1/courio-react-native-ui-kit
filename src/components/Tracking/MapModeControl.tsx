import type { LucideIcon } from 'lucide-react-native';
import { LocateFixed, Navigation, Route } from 'lucide-react-native';
import { View } from 'react-native';

import { IconLabel, PressableScale, useTheme } from '@/design-system';

import type { MapMode } from './map-mode';

function ModeButton({ icon, label, active, onPress, hint }: { icon: LucideIcon; label: string; active: boolean; onPress: () => void; hint: string }) {
  const { colors, spacing, radius, layout, shadow } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      haptic="selection"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ selected: active }}
      contentStyle={{
        minHeight: layout.minTouch,
        paddingHorizontal: spacing.lg,
        justifyContent: 'center',
        borderRadius: radius.pill,
        backgroundColor: active ? colors.text : colors.surface,
        borderWidth: active ? 0 : layout.borderWidth,
        borderColor: colors.line,
        overflow: 'hidden',
        ...shadow('md'),
      }}
    >
      <IconLabel icon={icon} label={label} variant="subhead" weight="bold" color={active ? 'textInverse' : 'text'} numberOfLines={1} />
    </PressableScale>
  );
}

export type MapModeControlProps = { mode: MapMode; onOverview: () => void; onFollow: () => void; followLabel?: string };

export function MapModeControl({ mode, onOverview, onFollow, followLabel = 'Follow rider' }: MapModeControlProps) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }} accessibilityRole="toolbar" accessibilityLabel="Map view">
      <ModeButton icon={Route} label="Full route" active={mode === 'overview'} hint="Shows the whole journey from start to drop-off" onPress={onOverview} />
      <ModeButton
        icon={mode === 'free' ? LocateFixed : Navigation}
        label={mode === 'free' ? 'Recenter' : followLabel}
        active={mode === 'follow'}
        hint="Keeps the map centered on the courier"
        onPress={onFollow}
      />
    </View>
  );
}

export function DistanceChip({ covered, left }: { covered: string; left: string }) {
  const { colors, spacing, radius, layout, shadow } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${covered} covered, ${left} to go`}
      style={{ alignSelf: 'flex-start', flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: layout.borderWidth, borderColor: colors.line, ...shadow('sm') }}
    >
      {/* audit-tokens-ignore: legend swatch matches the brand route stroke */}
      <IconLabel label={`${covered} covered`} variant="caption" color="primary" tabular leading={<View style={{ width: 14, height: 3, borderRadius: 2, backgroundColor: colors.primary }} />} />
      <IconLabel label={`${left} to go`} variant="caption" color="textMuted" tabular leading={<View style={{ width: 14, height: 3, borderRadius: 2, backgroundColor: colors.lineStrong }} />} />
    </View>
  );
}
