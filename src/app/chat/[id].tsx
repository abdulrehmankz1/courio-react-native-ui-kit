import { Stack } from 'expo-router';

import { ChatScreen } from '@/features/chat';

export default function ChatRoute() {
  return (
    <>
      <Stack.Screen options={{ presentation: 'card' }} />
      <ChatScreen />
    </>
  );
}
