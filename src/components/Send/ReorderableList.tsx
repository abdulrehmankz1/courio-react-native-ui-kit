import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useTheme } from '@/design-system';
import { haptic, springs } from '@/motion';

export type ReorderableListProps<T> = {
  items: readonly T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T, index: number) => ReactNode;
  onReorder: (from: number, to: number) => void;
  rowHeight: number;
  gap?: number;
  itemLabel: (item: T) => string;
};

type Positions = Record<string, number>;

const toPositions = (keys: readonly string[]): Positions => Object.fromEntries(keys.map((k, i) => [k, i]));

type RowProps = {
  id: string;
  index: number;
  count: number;
  slot: number;
  rowHeight: number;
  positions: SharedValue<Positions>;
  active: SharedValue<string>;
  onReorder: (from: number, to: number) => void;
  label: string;
  children: ReactNode;
};

function Row({ id, index, count, slot, rowHeight, positions, active, onReorder, label, children }: RowProps) {
  const { shadow } = useTheme();
  const y = useSharedValue(index * slot);
  const start = useSharedValue(0);
  const lift = useSharedValue(0);

  const pan = usePanGesture({
    activateAfterLongPress: 220,
    onActivate: () => {
      active.set(id);
      start.set(y.get());
      lift.set(withSpring(1, springs.snappy));
      scheduleOnRN(haptic, 'medium');
    },
    onUpdate: (e) => {
      const offset = start.get() + e.translationY;
      y.set(offset);
      const order = positions.get();
      const current = order[id];
      const next = Math.max(0, Math.min(count - 1, Math.round(offset / slot)));
      if (next === current) return;
      const updated: Positions = { ...order };
      for (const key in updated) {
        if (key !== id && updated[key] === next) updated[key] = current;
      }
      updated[id] = next;
      positions.set(updated);
      scheduleOnRN(haptic, 'selection');
    },
    onFinalize: () => {
      if (active.get() !== id) return;
      const to = positions.get()[id];
      lift.set(withSpring(0, springs.snappy));
      y.set(withSpring(to * slot, springs.snappy));
      active.set('');
      if (to !== index) scheduleOnRN(onReorder, index, to);
    },
  });

  useAnimatedReaction(
    () => positions.value[id],
    (pos, prev) => {
      if (pos !== undefined && pos !== prev && active.value !== id) y.set(withSpring(pos * slot, springs.snappy));
    },
  );

  const style = useAnimatedStyle(() => {
    const dragging = active.value === id;
    return { zIndex: dragging ? 10 : 1, transform: [{ translateY: y.value }, { scale: 1 + lift.value * 0.03 }], shadowOpacity: lift.value * 0.2, elevation: lift.value * 8 };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        accessible
        accessibilityLabel={`${label}, stop ${index + 1} of ${count}`}
        accessibilityHint="Long press and drag to reorder"
        accessibilityActions={[
          { name: 'increment', label: 'Move down' },
          { name: 'decrement', label: 'Move up' },
        ]}
        onAccessibilityAction={(e) => {
          const to = e.nativeEvent.actionName === 'increment' ? index + 1 : index - 1;
          if (to >= 0 && to < count) onReorder(index, to);
        }}
        style={[{ position: 'absolute', left: 0, right: 0, top: 0, height: rowHeight }, shadow('lg'), style]}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

export function ReorderableList<T>({ items, keyExtractor, renderItem, onReorder, rowHeight, gap, itemLabel }: ReorderableListProps<T>) {
  const { spacing } = useTheme();
  const space = gap ?? spacing.sm;
  const slot = rowHeight + space;
  const keys = items.map(keyExtractor);
  const signature = keys.join('|');
  const positions = useSharedValue<Positions>(toPositions(keys));
  const active = useSharedValue('');

  useEffect(() => {
    positions.set(toPositions(signature ? signature.split('|') : []));
  }, [positions, signature]);

  return (
    <View style={{ height: Math.max(0, items.length * slot - space) }}>
      {items.map((item, i) => (
        <Row key={keys[i]} id={keys[i]} index={i} count={items.length} slot={slot} rowHeight={rowHeight} positions={positions} active={active} onReorder={onReorder} label={itemLabel(item)}>
          {renderItem(item, i)}
        </Row>
      ))}
    </View>
  );
}
