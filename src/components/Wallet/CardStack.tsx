import { useState, type ReactNode } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { PressableScale, Skeleton, useTheme } from '@/design-system';
import { haptic, useSpringValue } from '@/motion';

import { CARD_ASPECT } from './PaymentCard';

export type CardStackItem = { id: string; node: ReactNode; label: string };

export type CardStackProps = {
  items: readonly CardStackItem[];
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  selectedId?: string;
  onSelect?: (id: string) => void;
};

export const CARD_STACK_PEEK = 52;
const PEEK = CARD_STACK_PEEK;
const SCALE_STEP = 0.045;

type LayerProps = { item: CardStackItem; index: number; count: number; t: ReturnType<typeof useSpringValue>; cardHeight: number; gap: number; selected: boolean; expanded: boolean; onPress: () => void };

function Layer({ item, index, count, t, cardHeight, gap, selected, expanded, onPress }: LayerProps) {
  const style = useAnimatedStyle(() => {
    const collapsedY = index * PEEK;
    const expandedY = index * (cardHeight + gap);
    const scale = 1 - (count - 1 - index) * SCALE_STEP * (1 - t.value);
    return { transform: [{ translateY: collapsedY + (expandedY - collapsedY) * t.value }, { scale }], zIndex: index };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: 0, height: cardHeight }, style]}>
      <PressableScale
        haptic={false}
        scaleTo={0.98}
        ripple={false}
        style={{ flex: 1 }}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={item.label}
        accessibilityState={{ selected, expanded }}
        accessibilityHint={expanded ? 'Double tap to select this card' : 'Double tap to show all cards'}
        contentStyle={{ flex: 1 }}
      >
        <View pointerEvents="none" style={{ flex: 1 }}>
          {item.node}
        </View>
      </PressableScale>
    </Animated.View>
  );
}

export function CardStack({ items, expanded, onExpandedChange, selectedId, onSelect }: CardStackProps) {
  const { spacing } = useTheme();
  const [width, setWidth] = useState(0);
  const t = useSpringValue(expanded ? 1 : 0, 'gentle');
  const cardHeight = width / CARD_ASPECT;
  const n = items.length;
  const collapsedH = cardHeight + (n - 1) * PEEK;
  const expandedH = n * cardHeight + (n - 1) * spacing.md;
  const frame = useAnimatedStyle(() => ({ height: collapsedH + (expandedH - collapsedH) * t.value }));
  return (
    <Animated.View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} style={[{ minHeight: 1 }, frame]}>
      {width > 0
        ? items.map((item, i) => (
            <Layer
              key={item.id}
              item={item}
              index={i}
              count={n}
              t={t}
              cardHeight={cardHeight}
              gap={spacing.md}
              selected={item.id === selectedId}
              expanded={expanded}
              onPress={() => {
                haptic('selection');
                if (!expanded) onExpandedChange(true);
                else onSelect?.(item.id);
              }}
            />
          ))
        : null}
    </Animated.View>
  );
}

// Collapsed stack placeholder: same card ratio, peek and back-card scale as CardStack.
export function CardStackSkeleton({ count = 3 }: { count?: number }) {
  const [width, setWidth] = useState(0);
  const cardHeight = width / CARD_ASPECT;
  return (
    <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} style={{ minHeight: 1, height: width ? cardHeight + (count - 1) * PEEK : undefined }} testID="card-stack-skeleton">
      {width
        ? Array.from({ length: count }, (_, i) => (
            <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: i * PEEK, transform: [{ scale: 1 - (count - 1 - i) * SCALE_STEP }] }}>
              <Skeleton aspectRatio={CARD_ASPECT} radius="xl" />
            </View>
          ))
        : null}
    </View>
  );
}
