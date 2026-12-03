import { router } from 'expo-router';
import { Bike } from 'lucide-react-native';
import { View } from 'react-native';

import { Card, Icon, IconLabel, SegmentedControl, Text, useTheme } from '@/design-system';
import { useRoleStore, type AppRole } from '@/store';

const options = [
  { value: 'customer', label: 'Sending' },
  { value: 'rider', label: 'Riding' },
] as const satisfies readonly { value: AppRole; label: string }[];

export function RoleSwitchCard() {
  const { colors, spacing, radius } = useTheme();
  const role = useRoleStore((s) => s.role);
  const setRole = useRoleStore((s) => s.setRole);

  const change = (next: AppRole) => {
    setRole(next);
    if (next === 'rider') router.push('/rider');
  };

  return (
    <Card variant="outlined" radius="xl" padding="lg" style={{ gap: spacing.md }}>
      <IconLabel
        gap="md"
        fill
        leading={
          <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon icon={Bike} size="md" color="primary" />
          </View>
        }
        label={
          <View>
            <Text variant="headline">App mode</Text>
            <Text variant="subhead" color="textMuted">
              {role === 'rider' ? 'You are delivering parcels.' : 'Switch to riding to earn on your own schedule.'}
            </Text>
          </View>
        }
      />
      <SegmentedControl options={options} value={role} onChange={change} accessibilityLabel="App mode" />
    </Card>
  );
}
