import { Stack } from 'expo-router';

import { TipScreen } from '@/features/tracking';

export default function TipRoute() {
  return (
    <>
      <Stack.Screen options={{ presentation: 'card' }} />
      <TipScreen />
    </>
  );
}
