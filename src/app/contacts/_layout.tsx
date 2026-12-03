import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/components';
import { useTheme } from '@/design-system';

export default function ContactsLayout() {
  const theme = useTheme();
  return <Stack screenOptions={stackScreenOptions(theme)} />;
}
