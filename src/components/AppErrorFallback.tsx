import { router } from 'expo-router';
import { TriangleAlert } from 'lucide-react-native';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { EmptyState, ThemeProvider, useTheme } from '@/design-system';

export type AppErrorFallbackProps = { error: Error; retry: () => Promise<void> };

function Fallback({ error, retry }: AppErrorFallbackProps) {
  const { colors, layout } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, justifyContent: 'center', paddingHorizontal: layout.screenGutter }}>
      <EmptyState
        icon={TriangleAlert}
        title="Something went wrong"
        message={__DEV__ ? error.message : 'This screen hit a problem. Try again, or head back home.'}
        action={{ label: 'Try again', onPress: () => retry().catch(() => undefined) }}
        secondaryAction={{ label: 'Go home', onPress: () => router.replace('/') }}
      />
    </View>
  );
}

// Root error screen, so a render crash never leaves a blank window behind a dismissed red box.
export function AppErrorFallback(props: AppErrorFallbackProps) {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Fallback {...props} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
