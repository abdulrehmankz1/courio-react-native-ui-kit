import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/components';
import { HeaderDefaults, useTheme } from '@/design-system';

export default function SettingsLayout() {
  const theme = useTheme();
  return (
    <HeaderDefaults variant="standard">
      <Stack screenOptions={stackScreenOptions(theme)} />
    </HeaderDefaults>
  );
}
