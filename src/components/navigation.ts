import type { NativeStackNavigationOptions } from 'expo-router';
import { Platform } from 'react-native';

import type { Theme } from '@/design-system';

export function stackScreenOptions(theme: Theme): NativeStackNavigationOptions {
  return {
    headerShown: false,
    presentation: 'card',
    contentStyle: { backgroundColor: theme.colors.canvas },
    animation: Platform.OS === 'android' ? 'fade_from_bottom' : 'default',
    gestureEnabled: true,
    fullScreenGestureEnabled: Platform.OS === 'ios',
  };
}

export const modalOptions: NativeStackNavigationOptions = { presentation: 'modal', animation: Platform.OS === 'android' ? 'slide_from_bottom' : 'default' };
export const fullScreenModalOptions: NativeStackNavigationOptions = { presentation: 'fullScreenModal', animation: 'fade' };
export const overlayOptions: NativeStackNavigationOptions = { presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } };
