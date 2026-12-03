import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useIslandClearance } from '@/components';
import { IconButton, useTheme } from '@/design-system';

const leave = () => (router.canGoBack() ? router.back() : router.replace('/rider'));

// Sits under the Island: back on the left, the turn banner (when en route) beside it.
export function NavTopBar({ children }: { children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const island = useIslandClearance();
  const { spacing, layout } = useTheme();
  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', top: Math.max(insets.top + 60, island + spacing.xs), left: layout.screenGutter, right: layout.screenGutter, flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm }}
    >
      <IconButton icon={ChevronLeft} label="Leave navigation" variant="surface" onPress={leave} />
      {children}
    </View>
  );
}
