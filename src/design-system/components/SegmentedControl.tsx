import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { feedback } from '@/audio';
import { useSpringValue } from '@/motion';

import { ensureContrast } from '../color';
import { useIsRTL } from '../direction';
import type { ThemeColors } from '../create-theme';
import { useTheme } from '../theme';
import { layout } from '../tokens';
import { PressableSurface } from './PressableSurface';
import { Text } from './Text';

export type SegmentOption<T extends string> = { value: T; label: string; count?: number };

export type SegmentedControlProps<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
};

const PAD = 4;

// Light: a white thumb lifted by its shadow. Dark: the elevated tone raised to 3:1 against the track, since shadows vanish on dark.
export function segmentColors(c: ThemeColors, isDark: boolean) {
  const track = c.sunken;
  const thumb = isDark ? ensureContrast(c.elevated, [track], 3, 'lighten') : c.surface;
  return { track, thumb };
}

export function SegmentedControl<T extends string>({ options, value, onChange, accessibilityLabel }: SegmentedControlProps<T>) {
  const { colors, radius, shadow, isDark } = useTheme();
  const tone = segmentColors(colors, isDark);
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const segment = width > 0 ? (width - PAD * 2) / options.length : 0;
  const x = useSpringValue(index * segment, 'indicator');
  // Transforms are physical, so the indicator travels left when the row is mirrored.
  const dir = useIsRTL() ? -1 : 1;
  const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * dir }] }));
  return (
    <View
      testID="segmented-tabs"
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', padding: PAD, borderRadius: radius.pill, backgroundColor: tone.track }}
    >
      {segment > 0 ? (
        <Animated.View
          testID="segmented-indicator"
          style={[
            { position: 'absolute', top: PAD, bottom: PAD, start: PAD, width: segment, borderRadius: radius.pill, backgroundColor: tone.thumb, ...(isDark ? {} : shadow('sm')) },
            indicator,
          ]}
        />
      ) : null}
      {options.map((o) => {
        const active = o.value === value;
        return (
          <PressableSurface
            key={o.value}
            haptic={false}
            scaleTo={1}
            radius={radius.pill}
            style={{ flex: 1 }}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={o.count !== undefined ? `${o.label}, ${o.count}` : o.label}
            onPress={() => {
              if (!active) feedback.tap();
              onChange(o.value);
            }}
            contentStyle={{ minHeight: layout.minTouch - PAD * 2 + 4, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}
          >
            <Text variant="callout" weight={active ? 'bold' : 'semibold'} color={active ? 'text' : 'textMuted'} numberOfLines={1}>
              {o.label}
            </Text>
            {o.count !== undefined ? (
              <Text variant="caption" color={active ? 'primary' : 'textSubtle'} tabular>
                {o.count}
              </Text>
            ) : null}
          </PressableSurface>
        );
      })}
    </View>
  );
}
