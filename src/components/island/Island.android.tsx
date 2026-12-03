import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text, useTheme } from '@/design-system';
import { springs } from '@/motion';

import { useIslandMorph, useIslandState } from './Island.shared';
import type { IslandProps } from './types';

export type { IslandProps } from './types';

const PILL_H = 56;

// Lowest y the compact island covers, for overlays that must sit below it.
export function useIslandClearance() {
  const { spacing } = useTheme();
  return useSafeAreaInsets().top + spacing.sm + PILL_H + spacing.sm;
}
const material = { ...springs.island, damping: 26, stiffness: 260 };

export function Island({ leading, trailing, title, expanded, isExpanded, defaultExpanded, onExpandedChange, visible = true, accessibilityLabel }: IslandProps) {
  const { colors, spacing, zIndex, shadow } = useTheme();
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { expanded: open, toggle } = useIslandState({ isExpanded, defaultExpanded, onExpandedChange });
  const [contentH, setContentH] = useState(120);

  const width = W - spacing.lg * 2;
  const pad = spacing.lg;
  const { shell, compactContent, expandedContent } = useIslandMorph({
    expanded: !!expanded && open,
    visible,
    spring: material,
    compact: { width, height: PILL_H, radius: PILL_H / 2 },
    open: { width, height: contentH + pad * 2, radius: 28 },
    hiddenWidth: width * 0.7,
  });

  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { alignItems: 'center', zIndex: zIndex.island, elevation: zIndex.island }]}>
      <Animated.View style={[{ marginTop: insets.top + spacing.sm, backgroundColor: colors.elevated, overflow: 'hidden', ...shadow('lg') }, shell]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ expanded: !!expanded && open }}
          disabled={!expanded}
          onPress={toggle}
          android_ripple={{ color: colors.ripple }}
          style={{ flex: 1 }}
        >
          <Animated.View pointerEvents="none" style={[{ height: PILL_H, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, gap: spacing.md }, compactContent]}>
            {leading}
            <View style={{ flex: 1 }}>
              {title ? (
                <Text variant="callout" weight="bold" numberOfLines={1}>
                  {title}
                </Text>
              ) : null}
            </View>
            {trailing}
          </Animated.View>
          {expanded ? (
            <Animated.View style={[{ position: 'absolute', top: 0, left: 0, width, padding: pad }, expandedContent]}>
              <View onLayout={(e) => setContentH(e.nativeEvent.layout.height)}>{expanded}</View>
            </Animated.View>
          ) : null}
        </Pressable>
      </Animated.View>
    </View>
  );
}
