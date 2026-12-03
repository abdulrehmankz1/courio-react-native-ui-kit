import { router } from 'expo-router';
import { Fingerprint, KeyRound, LockKeyhole, LogOut, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { MenuGroup, SettingsGroup, SettingsRow } from '@/components';
import { Button, Icon, ListRow, Screen, SectionLabel, Tag, Text, toast, useDisclosure, useTheme } from '@/design-system';
import { useLayoutTransition, useExiting, StaggerItem } from '@/motion';
import { biometricAvailable } from '@/features/auth/biometric';
import { useAuthStore } from '@/store';

import { ChangePasswordSheet } from './ChangePasswordSheet';
import { initialDevices } from './data';

export function SecurityScreen() {
  const { colors, spacing, radius } = useTheme();
  const password = useDisclosure();
  const biometric = useAuthStore((s) => s.biometricEnabled);
  const setBiometric = useAuthStore((s) => s.setBiometricEnabled);
  const pinSet = useAuthStore((s) => s.pinSet);
  const [twoStep, setTwoStep] = useState(true);
  const [devices, setDevices] = useState(initialDevices);
  const layout = useLayoutTransition();
  const exiting = useExiting();

  const signOutAll = () => {
    setDevices((d) => d.filter((x) => x.current));
    toast.success('Signed out everywhere else');
  };

  return (
    <Screen header={{ title: 'Security', variant: 'large', back: true }} gap="xl">
      <StaggerItem index={1}>
        <SettingsGroup title="Sign-in">
          {biometricAvailable ? (
            <SettingsRow
              type="toggle"
              icon={Fingerprint}
              title="Biometric unlock"
              subtitle="Face or fingerprint after the app was in the background"
              value={biometric}
              onValueChange={(v) => {
                // Turning it on goes through the scan screen, never a silent switch.
                if (v) return router.push('/biometric');
                setBiometric(false);
                toast.show({ title: 'Biometric unlock off', tone: 'default' });
              }}
            />
          ) : null}
          <SettingsRow type="link" icon={LockKeyhole} title="App PIN" value={pinSet ? 'On' : 'Off'} subtitle={pinSet ? 'Change your 4-digit PIN' : 'Lock Courio with a 4-digit PIN'} onPress={() => router.push({ pathname: '/set-pin', params: { change: '1' } })} />
          {pinSet ? <SettingsRow type="link" icon={LockKeyhole} title="Turn off App PIN" subtitle="Enter your current PIN to remove the lock" onPress={() => router.push({ pathname: '/set-pin', params: { off: '1' } })} /> : null}
          <SettingsRow type="link" icon={KeyRound} title="Change password" subtitle="Last changed 3 months ago" onPress={password.open} />
          <SettingsRow type="toggle" icon={ShieldCheck} title="Two-step verification" subtitle="Code by text on new devices" value={twoStep} onValueChange={setTwoStep} />
        </SettingsGroup>
      </StaggerItem>
      <StaggerItem index={2} style={{ gap: spacing.sm }}>
        <SectionLabel>Active devices</SectionLabel>
        <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' }}>
          {devices.map((d) => (
            <Animated.View key={d.id} layout={layout} exiting={exiting}>
              <ListRow
                title={d.name}
                subtitle={d.current ? d.place : `${d.place} · ${d.seen}`}
                left={
                  <View style={{ width: 36, height: 36, borderRadius: radius.sm, backgroundColor: colors.sunken, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon icon={d.icon} size="md" color="textMuted" />
                  </View>
                }
                right={d.current ? <Tag label="This device" tone="success" /> : <Text variant="callout" weight="bold" color="danger">Sign out</Text>}
                onPress={d.current ? undefined : () => setDevices((list) => list.filter((x) => x.id !== d.id))}
                chevron={false}
                accessibilityHint={d.current ? undefined : 'Signs this device out'}
              />
            </Animated.View>
          ))}
        </View>
      </StaggerItem>
      <StaggerItem index={3}>
        <Button label="Sign out of all other devices" variant="outline" leftIcon={LogOut} onPress={signOutAll} disabled={devices.length <= 1} />
      </StaggerItem>
      <StaggerItem index={4}>
        <MenuGroup items={[{ id: 'privacy', title: 'Privacy and data', subtitle: 'Location, analytics, data export', icon: ShieldCheck, href: '/settings/privacy' }]} />
      </StaggerItem>
      <ChangePasswordSheet visible={password.visible} onClose={password.close} />
    </Screen>
  );
}
