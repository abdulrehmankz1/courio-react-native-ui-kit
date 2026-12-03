import { render, type RenderOptions } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ReducedMotionConfig } from 'react-native-reanimated';
import { SafeAreaProvider, type Metrics } from 'react-native-safe-area-context';
import type { StoreApi } from 'zustand';

import { defaultDeviceAccessibility, resetAnnouncer, resetVisualAlerts, useDeviceAccessibility } from '@/accessibility';
import { resetLaunchSound, sound } from '@/audio';
import { ThemeProvider, toast, ToastHost, type ColorScheme, type ThemePresetName } from '@/design-system';
import { useReduceMotionMode } from '@/motion';
import { pinVault, useAuthStore, useHandoffStore, useOnboardingStore, usePreferencesStore, useProfileStore, useRiderStore, useRoleStore, useSendDraftStore, type AccessibilityPreferences, type MotionPreference, type TextSizePreference } from '@/store';

import { iPhoneMetrics, setDefaultSafeAreaMetrics } from './safe-area-mock';

export type TestEnvironment = {
  scheme?: ColorScheme;
  preset?: ThemePresetName;
  motion?: MotionPreference;
  textSize?: TextSizePreference;
  metrics?: Metrics;
  // Accessibility preferences, e.g. `{ highContrast: true }` or `{ screenReaderMode: 'on' }`.
  a11y?: Partial<AccessibilityPreferences>;
};

function snapshot<S>(store: StoreApi<S>) {
  const initial = store.getState();
  return () => store.setState(initial, true);
}

const restorers = [useAuthStore, useOnboardingStore, usePreferencesStore, useRoleStore, useSendDraftStore, useHandoffStore, useProfileStore, useRiderStore].map((store) => snapshot<object>(store));

export function resetAppState() {
  restorers.forEach((restore) => restore());
  pinVault.clear().catch(() => undefined);
  for (let i = 0; i < 4; i++) toast.dismiss();
  sound.releaseAll();
  resetLaunchSound();
  resetAnnouncer();
  resetVisualAlerts();
  useDeviceAccessibility.setState({ ...defaultDeviceAccessibility, known: false });
  setDefaultSafeAreaMetrics(iPhoneMetrics);
}

export function applyEnvironment({ scheme = 'light', preset = 'courio', motion = 'system', textSize = 'default', metrics = iPhoneMetrics, a11y }: TestEnvironment = {}) {
  usePreferencesStore.setState({ theme: scheme, preset, motion, textSize, ...a11y });
  setDefaultSafeAreaMetrics(metrics);
}

// Mirrors the root layout: every Reanimated animation follows the user's motion preference.
function MotionConfig() {
  return <ReducedMotionConfig mode={useReduceMotionMode()} />;
}

export function TestProviders({ children, scheme = 'light', metrics = iPhoneMetrics }: Pick<TestEnvironment, 'scheme' | 'metrics'> & { children: ReactNode }) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider initialMetrics={metrics}>
        <ThemeProvider scheme={scheme}>
          <MotionConfig />
          {children}
          <ToastHost />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export function renderWithProviders(ui: ReactElement, { scheme = 'light', preset, motion, textSize, metrics = iPhoneMetrics, a11y, ...options }: TestEnvironment & RenderOptions = {}) {
  applyEnvironment({ scheme, preset, motion, textSize, metrics, a11y });
  return render(ui, {
    ...options,
    wrapper: ({ children }) => (
      <TestProviders scheme={scheme} metrics={metrics}>
        {children}
      </TestProviders>
    ),
  });
}
