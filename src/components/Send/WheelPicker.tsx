import { useEffect, useRef } from 'react';
import { Platform, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Animated, { interpolate, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Text, useTheme } from '@/design-system';
import { haptic } from '@/motion';

export type WheelOption<T extends string | number> = { value: T; label: string };

export type WheelPickerProps<T extends string | number> = {
  options: readonly WheelOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  visible?: 3 | 5;
};

const ITEM = 44;
// The 3D drum tilt flattens rows in browsers, so web keeps the scale and opacity falloff only.
const TILT = Platform.OS !== 'web';

function WheelItem({ index, label, y }: { index: number; label: string; y: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const d = index - y.value / ITEM;
    return {
      opacity: interpolate(Math.abs(d), [0, 1, 2.5], [1, 0.5, 0.15], 'clamp'),
      transform: TILT
        ? [{ perspective: 600 }, { rotateX: `${interpolate(d, [-3, 0, 3], [40, 0, -40], 'clamp')}deg` }, { scale: interpolate(Math.abs(d), [0, 2], [1, 0.88], 'clamp') }]
        : [{ scale: interpolate(Math.abs(d), [0, 2], [1, 0.88], 'clamp') }],
    };
  });
  return (
    <Animated.View style={[{ height: ITEM, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text variant="title3" tabular>
        {label}
      </Text>
    </Animated.View>
  );
}

export function WheelPicker<T extends string | number>({ options, value, onChange, label, visible = 5 }: WheelPickerProps<T>) {
  const { colors, radius } = useTheme();
  const ref = useRef<Animated.ScrollView>(null);
  const selected = Math.max(0, options.findIndex((o) => o.value === value));
  const y = useSharedValue(selected * ITEM);
  const lastTick = useSharedValue(selected);
  const pad = ((visible - 1) / 2) * ITEM;

  useEffect(() => {
    if (Math.round(y.get() / ITEM) !== selected) ref.current?.scrollTo({ y: selected * ITEM, animated: true });
  }, [selected, y]);

  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
  });

  useAnimatedReaction(
    () => Math.round(y.value / ITEM),
    (i, prev) => {
      if (prev !== null && i !== prev && i !== lastTick.value) {
        lastTick.set(i);
        scheduleOnRN(haptic, 'selection');
      }
    },
  );

  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.min(options.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ITEM)));
    const next = options[i];
    if (next && next.value !== value) onChange(next.value);
  };

  const nudge = (dir: 1 | -1) => {
    const next = options[Math.min(options.length - 1, Math.max(0, selected + dir))];
    if (next) onChange(next.value);
  };

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: options[selected]?.label }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      style={{ height: ITEM * visible, justifyContent: 'center' }}
    >
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, height: ITEM, borderRadius: radius.md, backgroundColor: colors.primarySoft }} />
      <Animated.ScrollView
        ref={ref}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM}
        decelerationRate="fast"
        nestedScrollEnabled
        style={{ height: ITEM * visible, flexGrow: 0 }}
        contentOffset={{ x: 0, y: selected * ITEM }}
        onLayout={() => ref.current?.scrollTo({ y: selected * ITEM, animated: false })}
        contentContainerStyle={{ paddingVertical: pad }}
        onMomentumScrollEnd={settle}
        onScrollEndDrag={(e) => {
          if (!e.nativeEvent.velocity?.y) settle(e);
        }}
      >
        {options.map((o, i) => (
          <WheelItem key={String(o.value)} index={i} label={o.label} y={y} />
        ))}
      </Animated.ScrollView>
    </View>
  );
}
