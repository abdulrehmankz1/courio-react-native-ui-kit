import { Bell } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { SettingsGroup, SettingsRow } from '@/components';
import { Screen, useTheme } from '@/design-system';
import { StaggerItem, useTimingValue } from '@/motion';

import { notificationGroups } from './data';
import { useNotificationPrefs } from './notification-prefs';

export function NotificationPrefsScreen() {
  const { spacing } = useTheme();
  const { enabled, prefs, setEnabled, setPref } = useNotificationPrefs();
  const fade = useTimingValue(enabled ? 1 : 0.4, 'base');
  const dim = useAnimatedStyle(() => ({ opacity: fade.value }));

  return (
    <Screen header={{ title: 'Notifications', variant: 'large', back: true }} gap="xl">
      <StaggerItem index={0}>
        <SettingsGroup footer="Delivery codes and security alerts are always sent.">
          <SettingsRow type="toggle" icon={Bell} title="Allow notifications" value={enabled} onValueChange={setEnabled} />
        </SettingsGroup>
      </StaggerItem>
      <Animated.View style={[{ gap: spacing.xl }, dim]} pointerEvents={enabled ? 'auto' : 'none'}>
        {notificationGroups.map((group, i) => (
          <StaggerItem key={group.title} index={i + 1}>
            <View>
              <SettingsGroup title={group.title} footer={group.footer}>
                {group.items.map((item) => (
                  <SettingsRow key={item.key} type="toggle" title={item.title} subtitle={item.subtitle} value={enabled && prefs[item.key]} onValueChange={(v) => setPref(item.key, v)} />
                ))}
              </SettingsGroup>
            </View>
          </StaggerItem>
        ))}
      </Animated.View>
    </Screen>
  );
}
