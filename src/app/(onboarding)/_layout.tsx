import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/components';
import { HeaderDefaults, useTheme } from '@/design-system';

export default function OnboardingLayout() {
  const theme = useTheme();
  return (
    <HeaderDefaults variant="transparent">
      <Stack screenOptions={stackScreenOptions(theme)} />
    </HeaderDefaults>
  );
}
