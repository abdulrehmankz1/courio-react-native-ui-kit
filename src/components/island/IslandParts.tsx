import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon, isAndroid, ProgressBar, Text, useTheme, withAlpha } from '@/design-system';

export function IslandIcon({ icon, tone = 'primary' }: { icon: LucideIcon; tone?: 'primary' | 'success' | 'warning' }) {
  const { colors } = useTheme();
  const tint = { primary: colors.primary, success: colors.success, warning: colors.warning }[tone];
  return (
    <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: withAlpha(tint, 0.2), alignItems: 'center', justifyContent: 'center' }}>
      <Icon icon={icon} size={15} tint={tint} strokeWidth={2.4} />
    </View>
  );
}

export function IslandLabel({ children, muted }: { children: string; muted?: boolean }) {
  return (
    <Text variant="footnote" weight="bold" color={isAndroid ? (muted ? 'textMuted' : 'text') : muted ? 'onIslandMuted' : 'onIsland'} numberOfLines={1} tabular>
      {children}
    </Text>
  );
}

export function IslandProgress({ value }: { value: number }) {
  const { colors } = useTheme();
  return <ProgressBar value={value} height={5} track={isAndroid ? colors.sunken : withAlpha(colors.onIsland, 0.16)} />;
}

export function IslandText({ children, variant = 'headline', muted }: { children: string; variant?: 'headline' | 'subhead' | 'title3'; muted?: boolean }) {
  return (
    <Text variant={variant} color={isAndroid ? (muted ? 'textMuted' : 'text') : muted ? 'onIslandMuted' : 'onIsland'} numberOfLines={2}>
      {children}
    </Text>
  );
}
