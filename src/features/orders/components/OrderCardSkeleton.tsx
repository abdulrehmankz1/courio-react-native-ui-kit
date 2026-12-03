import { View } from 'react-native';

import { OrderCardSkeleton } from '@/components';
import { useTheme } from '@/design-system';

// The first `live` cards use the active variant, like live orders at the top of the Active tab.
export function OrderListSkeleton({ count = 3, live = 0 }: { count?: number; live?: number }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }} accessibilityLabel="Loading orders" accessibilityRole="progressbar">
      {Array.from({ length: count }, (_, i) => (
        <OrderCardSkeleton key={i} variant={i < live ? 'active' : 'default'} />
      ))}
    </View>
  );
}
