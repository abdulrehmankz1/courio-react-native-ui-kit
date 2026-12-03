import { Stack } from 'expo-router';

import { RateScreen } from '@/features/tracking';

export default function RateRoute() {
  return (
    <>
      <Stack.Screen options={{ presentation: 'card' }} />
      <RateScreen />
    </>
  );
}
