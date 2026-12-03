import { Platform, type TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const isIOS = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';
export const isWeb = Platform.OS === 'web';
export const isNative = isIOS || isAndroid;

// The browser focus outline is square and clips rounded fields; inputs draw their own themed focus border instead.
export const inputResetFor = (os: typeof Platform.OS): TextStyle | null => (os === 'web' ? { outlineStyle: 'solid', outlineWidth: 0, outlineColor: 'transparent' } : null);
export const webInputReset = inputResetFor(Platform.OS);

export const DYNAMIC_ISLAND_MIN_INSET = 59;

export type TopCutout = 'dynamicIsland' | 'notch' | 'punchHole' | 'none';

export function getTopCutout(topInset: number): TopCutout {
  if (isIOS) {
    if (topInset >= DYNAMIC_ISLAND_MIN_INSET) return 'dynamicIsland';
    if (topInset >= 44) return 'notch';
    return 'none';
  }
  if (isAndroid) return topInset > 24 ? 'punchHole' : 'none';
  return 'none';
}

export function useDeviceCutout() {
  const insets = useSafeAreaInsets();
  const cutout = getTopCutout(insets.top);
  return {
    insets,
    cutout,
    hasDynamicIsland: cutout === 'dynamicIsland',
    hasNotch: cutout === 'notch',
    hasHomeIndicator: isIOS && insets.bottom > 0,
  };
}

export function platformSelect<T>(options: { ios: T; android: T; web?: T }): T {
  if (isIOS) return options.ios;
  if (isWeb) return options.web ?? options.ios;
  return options.android;
}

export const supportsRipple = isAndroid;
export const supportsBlur = isIOS;
