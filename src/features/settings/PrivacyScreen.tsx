import { router } from 'expo-router';
import { BarChart3, Contact, Download, FileText, Gift, MapPin, Trash2 } from 'lucide-react-native';
import { useState } from 'react';

import { MenuGroup, SettingsGroup, SettingsRow } from '@/components';
import { Screen, toast } from '@/design-system';
import { StaggerItem } from '@/motion';
import { delay, formatRelative } from '@/services';

import { usePrivacyPrefs, type PrivacyKey } from './privacy-prefs';

const toggles: readonly { key: PrivacyKey; title: string; subtitle: string; icon: typeof MapPin }[] = [
  { key: 'shareLocationWithCourier', title: 'Share live location with my courier', subtitle: 'Only during an active delivery', icon: MapPin },
  { key: 'analytics', title: 'Usage analytics', subtitle: 'Anonymous data that helps us fix bugs', icon: BarChart3 },
  { key: 'personalisedOffers', title: 'Personalised offers', subtitle: 'Deals based on how you send', icon: Gift },
  { key: 'contactsSync', title: 'Find recipients from contacts', subtitle: 'Matched on this device only', icon: Contact },
];

export function PrivacyScreen() {
  const prefs = usePrivacyPrefs((s) => s.prefs);
  const setPref = usePrivacyPrefs((s) => s.setPref);
  const exportedAt = usePrivacyPrefs((s) => s.exportRequestedAt);
  const [exporting, setExporting] = useState(false);

  const requestExport = async () => {
    setExporting(true);
    await delay(800);
    usePrivacyPrefs.getState().requestExport();
    setExporting(false);
    toast.success('Data export requested', 'We’ll email a download link within 24 hours.');
  };

  return (
    <Screen header={{ title: 'Privacy and data', variant: 'large', back: true }} gap="xl">
      <StaggerItem index={0}>
        <SettingsGroup title="Your choices" footer="Changes apply right away on this account.">
          {toggles.map((t) => (
            <SettingsRow key={t.key} type="toggle" icon={t.icon} title={t.title} subtitle={t.subtitle} value={prefs[t.key]} onValueChange={(v) => setPref(t.key, v)} />
          ))}
        </SettingsGroup>
      </StaggerItem>
      <StaggerItem index={1}>
        <SettingsGroup title="Your data">
          <SettingsRow type="link" icon={Download} title={exporting ? 'Preparing export…' : 'Download my data'} subtitle={exportedAt ? `Last requested ${formatRelative(exportedAt, new Date().toISOString())}` : 'Orders, addresses and messages as a file'} onPress={() => (exporting ? undefined : void requestExport())} />
          <SettingsRow type="link" icon={FileText} title="Privacy policy" onPress={() => router.push('/legal/privacy')} />
        </SettingsGroup>
      </StaggerItem>
      <StaggerItem index={2}>
        <MenuGroup items={[{ id: 'delete', title: 'Delete account', icon: Trash2, destructive: true, href: '/settings/delete-account' }]} />
      </StaggerItem>
    </Screen>
  );
}
