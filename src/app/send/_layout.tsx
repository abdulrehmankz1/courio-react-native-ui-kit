import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/components';
import { HeaderDefaults, useTheme } from '@/design-system';

export default function SendLayout() {
  const theme = useTheme();
  return (
    <HeaderDefaults variant="standard">
      <Stack screenOptions={stackScreenOptions(theme)}>
        <Stack.Screen name="finding" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack>
    </HeaderDefaults>
  );
}
