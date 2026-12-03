import type { ReactNode } from 'react';
import type { Metrics } from 'react-native-safe-area-context';

const libraryMock = jest.requireActual<{ default: typeof import('react-native-safe-area-context') }>('react-native-safe-area-context/jest/mock').default;

export const iPhoneMetrics: Metrics = { frame: { x: 0, y: 0, width: 402, height: 874 }, insets: { top: 62, right: 0, bottom: 34, left: 0 } };

export const androidMetrics: Metrics = { frame: { x: 0, y: 0, width: 412, height: 915 }, insets: { top: 32, right: 0, bottom: 24, left: 0 } };

export const iPhone17ProMetrics: Metrics = iPhoneMetrics;

export const iPhoneSEMetrics: Metrics = { frame: { x: 0, y: 0, width: 375, height: 667 }, insets: { top: 20, right: 0, bottom: 0, left: 0 } };

export const androidPunchHoleMetrics: Metrics = androidMetrics;

export const androidThreeButtonMetrics: Metrics = { frame: { x: 0, y: 0, width: 412, height: 915 }, insets: { top: 0, right: 0, bottom: 48, left: 0 } };

export const safeAreaPresets = { iPhone17Pro: iPhone17ProMetrics, iPhoneSE: iPhoneSEMetrics, androidPunchHole: androidPunchHoleMetrics, androidThreeButton: androidThreeButtonMetrics } as const;

let defaultMetrics: Metrics = iPhoneMetrics;

// Metrics used by any SafeAreaProvider rendered without `initialMetrics` (e.g. the root layout).
export function setDefaultSafeAreaMetrics(metrics: Metrics) {
  defaultMetrics = metrics;
}

function SafeAreaProvider({ children, initialMetrics }: { children?: ReactNode; initialMetrics?: Metrics | null }) {
  const Provider = libraryMock.SafeAreaProvider;
  // expo-router's ExpoRoot passes a zero-size SSR placeholder in tests; treat it as unset.
  const measured = initialMetrics && initialMetrics.frame.width > 0 ? initialMetrics : defaultMetrics;
  return <Provider initialMetrics={measured}>{children}</Provider>;
}

// `initialWindowMetrics` follows the metrics set for the current test, like a real device would.
export const safeAreaMock = Object.defineProperty({ ...libraryMock, SafeAreaProvider }, 'initialWindowMetrics', { enumerable: true, get: () => defaultMetrics });
