import { router } from 'expo-router';
import { Download, FileText, Mail, ShieldCheck, Trash2 } from 'lucide-react-native';

import { APP_LINKS, mailUrl, MenuGroup, openExternal, SettingsGroup, SettingsRow } from '@/components';
import { Screen, Text } from '@/design-system';
import { StaggerItem } from '@/motion';

export function DataAccountScreen() {
  return (
    <Screen header={{ title: 'Data and account', variant: 'large', back: true }} gap="xl">
      <Text variant="body" color="textMuted">
        See what Courio keeps about you, choose how it is used, take a copy, or close your account for good.
      </Text>
      <StaggerItem index={0}>
        <SettingsGroup title="Your data" footer="Exports include orders, addresses and messages.">
          <SettingsRow type="link" icon={ShieldCheck} title="Privacy choices" subtitle="Location sharing, analytics, offers" onPress={() => router.push('/settings/privacy')} />
          <SettingsRow type="link" icon={Download} title="Download my data" subtitle="Request a copy from Privacy and data" onPress={() => router.push('/settings/privacy')} />
          <SettingsRow type="link" icon={FileText} title="Privacy Policy" onPress={() => router.push('/legal/privacy')} />
          <SettingsRow
            type="link"
            icon={Mail}
            title="Contact about my data"
            subtitle={APP_LINKS.supportEmail}
            onPress={() => openExternal(mailUrl(APP_LINKS.supportEmail, 'Data request'), { title: 'Couldn’t open your mail app', message: APP_LINKS.supportEmail, tone: 'error' })}
          />
        </SettingsGroup>
      </StaggerItem>
      <StaggerItem index={1}>
        <MenuGroup items={[{ id: 'delete', title: 'Delete account', subtitle: 'Erased within 30 days', icon: Trash2, destructive: true, href: '/settings/delete-account' }]} />
      </StaggerItem>
    </Screen>
  );
}
