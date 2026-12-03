import { Stack } from 'expo-router';

import { modalOptions, stackScreenOptions } from '@/components';
import { HeaderDefaults, useTheme } from '@/design-system';

// Every rider screen follows the app theme; cockpit screens are only darker when the theme is dark.
export default function RiderLayout() {
  const theme = useTheme();
  return (
    <HeaderDefaults variant="standard">
      <Stack screenOptions={stackScreenOptions(theme)}>
        <Stack.Screen name="request" options={{ ...modalOptions, gestureEnabled: false }} />
      </Stack>
    </HeaderDefaults>
  );
}
