import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/components';
import { useTheme } from '@/design-system';

export default function AddressesLayout() {
  const theme = useTheme();
  return <Stack screenOptions={stackScreenOptions(theme)} />;
}
