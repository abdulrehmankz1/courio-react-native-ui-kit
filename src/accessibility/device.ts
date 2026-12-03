import { AccessibilityInfo, Platform } from 'react-native';
import { create } from 'zustand';

export type DeviceAccessibility = {
  screenReader: boolean;
  reduceMotion: boolean;
  boldText: boolean;
  highContrast: boolean;
  reduceTransparency: boolean;
  grayscale: boolean;
};

export const defaultDeviceAccessibility: DeviceAccessibility = {
  screenReader: false,
  reduceMotion: false,
  boldText: false,
  highContrast: false,
  reduceTransparency: false,
  grayscale: false,
};

type DeviceState = DeviceAccessibility & { known: boolean };

export const useDeviceAccessibility = create<DeviceState>()(() => ({ ...defaultDeviceAccessibility, known: false }));

const safe = (p: Promise<boolean> | undefined) => Promise.resolve(p).then((v) => v === true).catch(() => false);

// One snapshot of the OS settings; iOS-only and Android-only queries resolve false elsewhere.
export async function readDeviceAccessibility(): Promise<DeviceAccessibility> {
  const ios = Platform.OS === 'ios';
  const android = Platform.OS === 'android';
  const [screenReader, reduceMotion, boldText, darker, textContrast, reduceTransparency, grayscale] = await Promise.all([
    safe(AccessibilityInfo.isScreenReaderEnabled()),
    safe(AccessibilityInfo.isReduceMotionEnabled()),
    ios ? safe(AccessibilityInfo.isBoldTextEnabled()) : Promise.resolve(false),
    ios ? safe(AccessibilityInfo.isDarkerSystemColorsEnabled()) : Promise.resolve(false),
    android ? safe(AccessibilityInfo.isHighTextContrastEnabled()) : Promise.resolve(false),
    ios ? safe(AccessibilityInfo.isReduceTransparencyEnabled()) : Promise.resolve(false),
    ios ? safe(AccessibilityInfo.isGrayscaleEnabled()) : Promise.resolve(false),
  ]);
  return { screenReader, reduceMotion, boldText, highContrast: darker || textContrast, reduceTransparency, grayscale };
}

let stop: (() => void) | null = null;

// Mirrors the OS accessibility settings into the store and keeps them live; idempotent, returns a stopper.
export function startDeviceAccessibility() {
  if (stop) return stop;
  const set = (patch: Partial<DeviceAccessibility>) => useDeviceAccessibility.setState(patch);
  const subs = [
    AccessibilityInfo.addEventListener('screenReaderChanged', (screenReader) => set({ screenReader })),
    AccessibilityInfo.addEventListener('reduceMotionChanged', (reduceMotion) => set({ reduceMotion })),
    AccessibilityInfo.addEventListener('boldTextChanged', (boldText) => set({ boldText })),
    AccessibilityInfo.addEventListener('darkerSystemColorsChanged', (highContrast) => set({ highContrast })),
    AccessibilityInfo.addEventListener('highTextContrastChanged', (highContrast) => set({ highContrast })),
    AccessibilityInfo.addEventListener('reduceTransparencyChanged', (reduceTransparency) => set({ reduceTransparency })),
    AccessibilityInfo.addEventListener('grayscaleChanged', (grayscale) => set({ grayscale })),
  ];
  readDeviceAccessibility()
    .then((snapshot) => useDeviceAccessibility.setState({ ...snapshot, known: true }))
    .catch(() => undefined);
  stop = () => {
    subs.forEach((s) => s?.remove());
    stop = null;
  };
  return stop;
}
