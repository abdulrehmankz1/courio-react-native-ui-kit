import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';

import { LiveAnnouncer } from '@/accessibility';
import { AppErrorFallback, fullScreenModalOptions, modalOptions, stackScreenOptions, type AppErrorFallbackProps } from '@/components';
import { DirectionProvider, ThemeProvider, ToastHost, useTheme } from '@/design-system';
import { useRouteGuard } from '@/features/auth';
import { ArrivalWatcher } from '@/features/tracking';
import { useLayoutDirection } from '@/i18n';
import { useStoresHydrated } from '@/store';

// Deep links into a full-screen modal (call, delivered) open over the tabs instead of as the first card.
export const unstable_settings = { anchor: '(tabs)' };

export function ErrorBoundary(props: AppErrorFallbackProps) {
  return <AppErrorFallback {...props} />;
}

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function RootStack() {
  const theme = useTheme();
  const redirecting = useRouteGuard();
  const base = theme.isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: theme.colors.primary, background: theme.colors.canvas, card: theme.colors.surface, text: theme.colors.text, border: theme.colors.line },
  };
  return (
    <NavigationThemeProvider value={navTheme}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack screenOptions={stackScreenOptions(theme)}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="scan" options={fullScreenModalOptions} />
        <Stack.Screen name="call/[id]" options={fullScreenModalOptions} />
        <Stack.Screen name="delivered/[id]" options={fullScreenModalOptions} />
        <Stack.Screen name="quote" options={modalOptions} />
        <Stack.Screen name="search" options={{ animation: 'fade' }} />
      </Stack>
      {/* Hides a guarded screen for the frame before the redirect lands. */}
      {redirecting ? <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.canvas }]} /> : null}
      <ToastHost />
      <ArrivalWatcher />
      <LiveAnnouncer />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const hydrated = useStoresHydrated();
  const direction = useLayoutDirection();
  const ready = (fontsLoaded || !!fontError) && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, direction }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <DirectionProvider value={direction}>
          <ThemeProvider>
            <RootStack />
          </ThemeProvider>
        </DirectionProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
