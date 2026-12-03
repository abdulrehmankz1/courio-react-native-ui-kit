import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useIslandClearance } from '@/components';
import { goBack, IconButton, useTheme } from '@/design-system';

// `belowIsland` drops the bar under a pill-style Island (notch iPhones, Android, web) so its buttons stay tappable.
export function MapTopBar({ right, belowIsland }: { right?: ReactNode; belowIsland?: boolean }) {
  const { spacing, layout } = useTheme();
  const insets = useSafeAreaInsets();
  const island = useIslandClearance();
  const top = belowIsland ? Math.max(insets.top, island) : insets.top;
  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, top: top + spacing.xs, paddingHorizontal: layout.screenGutter - spacing.xs, flexDirection: 'row', justifyContent: 'space-between' }}
    >
      <IconButton icon={ChevronLeft} label="Back" variant="surface" onPress={goBack} />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>{right}</View>
    </View>
  );
}
