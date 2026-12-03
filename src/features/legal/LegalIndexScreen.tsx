import { FileText, KeyRound, Scale, ShieldCheck, UserCog } from 'lucide-react-native';

import { MenuGroup, type MenuItem } from '@/components';
import { Screen, Text } from '@/design-system';
import { StaggerItem } from '@/motion';

import { privacyPolicy } from './content/privacy';
import { termsOfService } from './content/terms';

const documents: MenuItem[] = [
  { id: 'terms', title: termsOfService.title, subtitle: `Version ${termsOfService.version} · ${termsOfService.lastUpdated}`, icon: FileText, href: '/legal/terms' },
  { id: 'privacy', title: privacyPolicy.title, subtitle: `Version ${privacyPolicy.version} · ${privacyPolicy.lastUpdated}`, icon: ShieldCheck, href: '/legal/privacy' },
  { id: 'licenses', title: 'Open-source licences', subtitle: 'Packages, fonts and icons', icon: Scale, href: '/legal/licenses' },
];

const yours: MenuItem[] = [
  { id: 'permissions', title: 'Permissions and cookies', subtitle: 'What the app asks for and why', icon: KeyRound, href: '/legal/permissions' },
  { id: 'data', title: 'Data and account', subtitle: 'Privacy choices, export, delete', icon: UserCog, href: '/legal/data' },
];

export function LegalIndexScreen() {
  return (
    <Screen header={{ title: 'Legal', variant: 'large', back: true }} gap="xl">
      <StaggerItem index={0}>
        <MenuGroup title="Documents" items={documents} />
      </StaggerItem>
      <StaggerItem index={1}>
        <MenuGroup title="Your data" items={yours} />
      </StaggerItem>
      <Text variant="footnote" color="textSubtle" align="center">
        The documents in this kit are samples. Replace them with text reviewed for your company before you ship.
      </Text>
    </Screen>
  );
}
