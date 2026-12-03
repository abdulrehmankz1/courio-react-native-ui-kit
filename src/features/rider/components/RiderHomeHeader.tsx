import { router } from 'expo-router';
import { MapPin, Repeat } from 'lucide-react-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, IconButton, PressableScale, useTheme, IconLabel } from '@/design-system';

export type RiderHomeHeaderProps = { name: string; zone: string; online: boolean; onSwitchMode: () => void };

export function RiderHomeHeader({ name, zone, online, onSwitchMode }: RiderHomeHeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors, spacing, radius, layout } = useTheme();
  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: insets.top + spacing.sm, paddingHorizontal: layout.screenGutter, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
    >
      <PressableScale radius={radius.pill} onPress={() => router.push('/rider/profile')} accessibilityLabel={`${name}, open rider profile`} contentStyle={{ minWidth: layout.minTouch, minHeight: layout.minTouch, justifyContent: 'center' }}>
        <Avatar name={name} size="md" status={online ? 'online' : 'offline'} ring />
      </PressableScale>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <IconLabel icon={MapPin} iconColor="primary" label={zone} variant="subhead" weight="semibold" numberOfLines={1} style={{ paddingHorizontal: spacing.md, minHeight: 36, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }} />
      </View>
      <IconButton icon={Repeat} label="Switch to customer mode" variant="surface" onPress={onSwitchMode} style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill }} />
    </View>
  );
}
