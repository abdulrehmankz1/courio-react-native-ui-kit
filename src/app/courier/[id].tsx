import { Stack } from 'expo-router';

import { CourierProfileScreen } from '@/features/tracking';

export default function CourierRoute() {
  return (
    <>
      <Stack.Screen options={{ presentation: 'card' }} />
      <CourierProfileScreen />
    </>
  );
}
