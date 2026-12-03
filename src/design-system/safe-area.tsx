import { BottomTabBarHeightContext } from 'expo-router/js-tabs';
import { useContext, useEffect, useState, type ReactNode } from 'react';
import { Keyboard } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';

import { isIOS } from './platform';
import { spacing } from './tokens';

// Height of the open software keyboard in px, 0 while it is hidden.
export function useKeyboardHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener(isIOS ? 'keyboardWillShow' : 'keyboardDidShow', (e) => setHeight(e.endCoordinates.height));
    const hide = Keyboard.addListener(isIOS ? 'keyboardWillHide' : 'keyboardDidHide', () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}

export const useKeyboardVisible = () => useKeyboardHeight() > 0;

// The raised Send button rises this far above the tab bar, so tab screens clear it as well as the bar.
export const TAB_BAR_RAISE = spacing.xl;

export function tabBarClearance(tabBar: number) {
  return tabBar > 0 ? TAB_BAR_RAISE : 0;
}

// Space the end of scroll content must leave for the tab bar and raised Send button, or the home indicator.
export function screenBottomClearance({ bottom, tabBar }: Pick<ScreenInsets, 'bottom' | 'tabBar'>) {
  return bottom + tabBarClearance(tabBar);
}

// Bottom padding for a custom scroll container: clearance plus a comfortable end gap.
export function useContentInsetBottom(gap: number = spacing.xxl) {
  return screenBottomClearance(useScreenInsets()) + gap;
}

// Height of the custom TabBar (home-indicator inset included), 0 outside the tabs.
export function useTabBarHeight() {
  return useContext(BottomTabBarHeightContext) ?? 0;
}

export type ScreenInsets = EdgeInsets & {
  device: EdgeInsets;
  tabBar: number;
  keyboard: boolean;
};

// Insets content must clear; `bottom` is the tab bar or home indicator, and 0 while the keyboard is open.
export function useScreenInsets(): ScreenInsets {
  const device = useSafeAreaInsets();
  const tabBar = useTabBarHeight();
  const keyboard = useKeyboardVisible();
  const bottom = keyboard ? 0 : tabBar > 0 ? tabBar : device.bottom;
  return { top: device.top, left: device.left, right: device.right, bottom, device, tabBar: keyboard ? 0 : tabBar, keyboard };
}

// Re-measures insets where it is mounted, e.g. an iOS pageSheet modal whose top sits below the status bar.
export function SafeAreaBoundary({ children }: { children: ReactNode }) {
  return <SafeAreaProvider style={{ flex: 1 }}>{children}</SafeAreaProvider>;
}
