import { Stack } from 'expo-router';

import { overlayOptions, stackScreenOptions } from '@/components';
import { HeaderDefaults, useTheme } from '@/design-system';

export const unstable_settings = { anchor: 'login' };

export default function AuthLayout() {
  const theme = useTheme();
  return (
    <HeaderDefaults variant="transparent">
      <Stack screenOptions={stackScreenOptions(theme)}>
        <Stack.Screen name="signing-in" options={{ ...overlayOptions, gestureEnabled: false }} />
        <Stack.Screen name="lock" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack>
    </HeaderDefaults>
  );
}
