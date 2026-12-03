import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

// Read by VoiceOver/TalkBack but not drawn, e.g. "12 orders" before a list.
export function VisuallyHidden({ children, testID }: { children: ReactNode; testID?: string }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0.01 }}>
      <Text testID={testID}>{children}</Text>
    </View>
  );
}
