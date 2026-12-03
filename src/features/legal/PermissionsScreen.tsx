import { Bell, Camera, Contact, Fingerprint, MapPin, Settings } from 'lucide-react-native';
import { Linking, View } from 'react-native';

import { Button, Card, Icon, Text, toast, Screen, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';

import { SampleNotice } from './components/SampleNotice';
import { permissions, type PermissionId } from './content/permissions';

const icons = { location: MapPin, notifications: Bell, camera: Camera, contacts: Contact, biometrics: Fingerprint } as const satisfies Record<PermissionId, typeof MapPin>;

async function openDeviceSettings() {
  try {
    await Linking.openSettings();
  } catch {
    toast.error('Couldn’t open device settings', 'Open Settings on your device and find Courio.');
  }
}

function Detail({ label, text }: { label: string; text: string }) {
  return (
    <Text variant="subhead" color="textMuted">
      <Text variant="subhead" weight="semibold">
        {label}{' '}
      </Text>
      {text}
    </Text>
  );
}

export function PermissionsScreen() {
  const { spacing, colors, radius } = useTheme();
  return (
    <Screen header={{ title: 'Permissions and cookies', variant: 'large', back: true }} gap="lg" footer={<Button label="Open device settings" leftIcon={Settings} onPress={() => void openDeviceSettings()} />}>
      <SampleNotice title="Demo placeholders — describe the permissions your build really asks for" message="Courio asks only when a feature needs it. You can change any of these later in your device settings. The app does not use browser-style tracking cookies; on web it keeps your preferences in local storage." />
      {permissions.map((perm, i) => (
        <StaggerItem key={perm.id} index={i}>
          <Card padding="lg">
            <View style={{ flexDirection: 'row', gap: spacing.md }} accessible accessibilityLabel={`${perm.title}. Why: ${perm.why} Used in: ${perm.where}. If you say no: ${perm.ifDenied}`}>
              <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' }}>
                <Icon icon={icons[perm.id]} size="md" color="primaryText" />
              </View>
              <View style={{ flex: 1, gap: spacing.xs }}>
                <Text variant="headline" accessibilityRole="header">
                  {perm.title}
                </Text>
                <Text variant="body" color="textMuted">
                  {perm.why}
                </Text>
                <Detail label="Used in:" text={perm.where} />
                <Detail label="If you say no:" text={perm.ifDenied} />
              </View>
            </View>
          </Card>
        </StaggerItem>
      ))}
      <Text variant="footnote" color="textSubtle" align="center">
        To change a permission, open Settings on your device, choose Courio, then turn each permission on or off.
      </Text>
    </Screen>
  );
}
