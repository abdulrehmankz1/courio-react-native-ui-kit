import { Bell, Hourglass, CircleHelp, Coins, CreditCard, Globe, Info, LogOut, MapPin, MessageSquareHeart, Scale, Shield, Sparkles, Trash2, User, Accessibility, SquareStack, Vibrate } from 'lucide-react-native';
import { useState } from 'react';

import { MenuGroup, SettingsGroup, SettingsRow, type MenuItem } from '@/components';
import { Dialog, Screen, toast, useDisclosure } from '@/design-system';
import { StaggerItem } from '@/motion';
import { useT } from '@/i18n';
import { getServiceLatency, setServiceLatency } from '@/services';
import { resetSession, usePreferencesStore } from '@/store';

import { AppearanceSection } from './AppearanceSection';
import { SoundsSection } from './SoundsSection';
import { useLanguages } from './use-languages';

// Dev builds only: makes every fake service slow so skeletons can be compared with the loaded screens.
function SlowServicesRow() {
  const [slow, setSlow] = useState(getServiceLatency() > 1);
  const toggle = (on: boolean) => {
    setServiceLatency(on ? 10 : 1);
    setSlow(on);
  };
  return (
    <SettingsGroup footer="Developer: stretches fake service delays tenfold to inspect loading states.">
      <SettingsRow type="toggle" title="Slow services" icon={Hourglass} value={slow} onValueChange={toggle} />
    </SettingsGroup>
  );
}

const account: MenuItem[] = [
  { id: 'profile', title: 'Personal details', icon: User, href: '/profile/edit' },
  { id: 'security', title: 'Security', subtitle: 'Biometrics, password, devices', icon: Shield, href: '/settings/security' },
  { id: 'addresses', title: 'Saved addresses', icon: MapPin, href: '/addresses' },
  { id: 'payments', title: 'Payment methods', icon: CreditCard, href: '/wallet/methods' },
];

const support: MenuItem[] = [
  { id: 'help', title: 'Help center', icon: CircleHelp, href: '/help' },
  { id: 'whats-new', title: "What’s new", icon: Sparkles, href: '/whats-new' },
  { id: 'feedback', title: 'Send feedback', icon: MessageSquareHeart, href: '/feedback' },
  { id: 'about', title: 'About Courio', icon: Info, href: '/about' },
  { id: 'legal', title: 'Legal', subtitle: 'Terms, privacy, licences', icon: Scale, href: '/legal' },
];

export function SettingsScreen() {
  const confirm = useDisclosure();
  const haptics = usePreferencesStore((s) => s.haptics);
  const setHaptics = usePreferencesStore((s) => s.setHaptics);
  const appIcon = usePreferencesStore((s) => s.appIcon);
  const currency = usePreferencesStore((s) => s.currency);
  const { current } = useLanguages();
  const t = useT();

  const preferences: MenuItem[] = [
    { id: 'language', title: t('settings.language'), icon: Globe, value: current?.nativeName ?? 'English', href: '/settings/language' },
    { id: 'currency', title: t('settings.currency'), icon: Coins, value: currency, href: '/settings/currency' },
    { id: 'notifications', title: t('settings.notifications'), icon: Bell, href: '/settings/notifications' },
    { id: 'accessibility', title: t('settings.accessibility'), icon: Accessibility, href: '/settings/accessibility' },
    { id: 'app-icon', title: 'App icon', icon: SquareStack, value: appIcon.charAt(0).toUpperCase() + appIcon.slice(1), href: '/settings/app-icon' },
  ];

  const leave = () => {
    confirm.close();
    // The route guard alone moves to /welcome; a second navigation here races it.
    void resetSession();
    toast.info('Signed out', 'See you soon.');
  };

  return (
    <Screen header={{ title: t('settings.title'), variant: 'large', back: true }} gap="xl">
      <StaggerItem index={0}>
        <AppearanceSection />
      </StaggerItem>
      <StaggerItem index={1}>
        <MenuGroup title={t('settings.account')} items={account} />
      </StaggerItem>
      <StaggerItem index={2}>
        <MenuGroup title={t('settings.preferences')} items={preferences} />
      </StaggerItem>
      <StaggerItem index={3}>
        <SettingsGroup footer="Subtle taps on selection and success.">
          <SettingsRow type="toggle" title="Haptic feedback" icon={Vibrate} value={haptics} onValueChange={setHaptics} />
        </SettingsGroup>
      </StaggerItem>
      <StaggerItem index={4}>
        <SoundsSection />
      </StaggerItem>
      <StaggerItem index={5}>
        <MenuGroup title={t('settings.support')} items={support} />
      </StaggerItem>
      <StaggerItem index={6}>
        <MenuGroup
          items={[
            { id: 'sign-out', title: t('settings.signOut'), icon: LogOut, onPress: confirm.open },
            { id: 'delete', title: 'Delete account', icon: Trash2, destructive: true, href: '/settings/delete-account' },
          ]}
        />
      </StaggerItem>
      {__DEV__ ? <SlowServicesRow /> : null}
      <Dialog
        visible={confirm.visible}
        onClose={confirm.close}
        title="Sign out of Courio?"
        message="Your saved addresses and cards stay on your account."
        icon={LogOut}
        actions={[
          { label: 'Cancel', tone: 'cancel' },
          { label: 'Sign out', tone: 'primary', onPress: leave },
        ]}
      />
    </Screen>
  );
}
