import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/components';
import { HeaderDefaults, useTheme } from '@/design-system';

export default function SystemLayout() {
  const theme = useTheme();
  return (
    <HeaderDefaults variant="transparent">
      <Stack screenOptions={stackScreenOptions(theme)}>
        <Stack.Screen name="update" options={{ gestureEnabled: false }} />
      </Stack>
    </HeaderDefaults>
  );
}
