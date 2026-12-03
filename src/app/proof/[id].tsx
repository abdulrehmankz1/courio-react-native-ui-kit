import { Stack } from 'expo-router';

import { ProofScreen } from '@/features/tracking';

export default function ProofRoute() {
  return (
    <>
      <Stack.Screen options={{ presentation: 'card' }} />
      <ProofScreen />
    </>
  );
}
