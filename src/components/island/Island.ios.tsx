import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Text, useDeviceCutout, useTheme } from '@/design-system';
import { springs } from '@/motion';

import { useIslandMorph, useIslandState } from './Island.shared';
import type { IslandProps } from './types';

export type { IslandProps } from './types';

const CUTOUT_W = 126;
const CUTOUT_H = 37;
const PILL_H = 40;

// Lowest y the compact island covers, for overlays that must sit below it.
export function useIslandClearance() {
  const { spacing } = useTheme();
  const { insets, hasDynamicIsland } = useDeviceCutout();
  return hasDynamicIsland ? insets.top : insets.top + spacing.xs + PILL_H + spacing.sm;
}

export function Island({ leading, trailing, title, expanded, isExpanded, defaultExpanded, onExpandedChange, visible = true, accessibilityLabel }: IslandProps) {
  const { colors, spacing, zIndex } = useTheme();
  const { width: W } = useWindowDimensions();
  const { insets, hasDynamicIsland } = useDeviceCutout();
  const { expanded: open, toggle } = useIslandState({ isExpanded, defaultExpanded, onExpandedChange });
  const [contentH, setContentH] = useState(120);

  const compactH = hasDynamicIsland ? CUTOUT_H : PILL_H;
  const compactW = Math.min(W - 40, hasDynamicIsland ? 250 : 236);
  const openW = W - (hasDynamicIsland ? 16 : 24);
  const pad = spacing.lg;
  const openH = contentH + pad * 2;
  const top = hasDynamicIsland ? Math.max(8, (insets.top - CUTOUT_H) / 2 - 3) : insets.top + spacing.xs;

  const { shell, compactContent, expandedContent } = useIslandMorph({
    expanded: !!expanded && open,
    visible,
    spring: springs.island,
    compact: { width: compactW, height: compactH, radius: compactH / 2 },
    open: { width: openW, height: openH, radius: hasDynamicIsland ? 42 : 32 },
    hiddenWidth: hasDynamicIsland ? CUTOUT_W : compactW * 0.6,
  });

  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { alignItems: 'center', zIndex: zIndex.island }]}>
      <Animated.View style={[{ marginTop: top, backgroundColor: colors.island, overflow: 'hidden' }, shell]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ expanded: !!expanded && open }}
          accessibilityHint={expanded ? 'Double tap to expand or collapse' : undefined}
          disabled={!expanded}
          onPress={toggle}
          style={{ flex: 1 }}
        >
          <Animated.View
            pointerEvents="none"
            style={[{ height: compactH, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, gap: spacing.sm }, compactContent]}
          >
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 }}>{leading}</View>
            {hasDynamicIsland ? (
              <View style={{ width: CUTOUT_W - spacing.lg * 2 }} />
            ) : title ? (
              <Text variant="footnote" weight="bold" color="onIsland" numberOfLines={1} style={{ flexShrink: 1 }}>
                {title}
              </Text>
            ) : null}
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: spacing.xs + 2 }}>{trailing}</View>
          </Animated.View>
          {expanded ? (
            <Animated.View style={[{ position: 'absolute', top: 0, left: 0, width: openW, padding: pad, paddingTop: hasDynamicIsland ? pad + 4 : pad }, expandedContent]}>
              <View onLayout={(e) => setContentH(e.nativeEvent.layout.height + (hasDynamicIsland ? 4 : 0))}>{expanded}</View>
            </Animated.View>
          ) : null}
        </Pressable>
      </Animated.View>
    </View>
  );
}
