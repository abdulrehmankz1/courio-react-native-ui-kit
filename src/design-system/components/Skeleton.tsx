import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useLoop } from '@/motion';

import { useTextMetrics } from '../text-metrics';
import { useTheme } from '../theme';
import { spacing, type RadiusToken, type SpacingToken, type TypographyVariant } from '../tokens';

export type SkeletonProps = {
  width?: DimensionValue;
  height?: number;
  radius?: RadiusToken | number;
  circle?: number;
  // Sizes the block like media with a fixed ratio (e.g. a payment card), instead of a fixed height.
  aspectRatio?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Skeleton({ width = '100%', height = 16, radius = 'sm', circle, aspectRatio, style, testID }: SkeletonProps) {
  const theme = useTheme();
  const [w, setW] = useState(0);
  const t = useLoop({ duration: 1300 });
  const shimmer = useAnimatedStyle(() => ({ transform: [{ translateX: -w + t.value * w * 2 }] }));
  const r = circle ? circle / 2 : typeof radius === 'number' ? radius : theme.radius[radius];
  return (
    <View
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={[{ width: circle ?? width, height: circle ?? (aspectRatio ? undefined : height), aspectRatio, borderRadius: r, backgroundColor: theme.colors.skeleton, overflow: 'hidden' }, style]}
    >
      {w > 0 ? (
        <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, width: w }, shimmer]}>
          <LinearGradient
            colors={[theme.colors.skeleton, theme.colors.skeletonHighlight, theme.colors.skeleton]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={{ flex: 1 }}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

export function SkeletonText({ lines = 3, gap = 'sm', lastWidth = '60%' }: { lines?: number; gap?: SpacingToken; lastWidth?: DimensionValue }) {
  return (
    <View style={{ gap: spacing[gap] }} accessible accessibilityLabel="Loading" accessibilityRole="progressbar">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} height={12} width={i === lines - 1 ? lastWidth : '100%'} />
      ))}
    </View>
  );
}

export type SkeletonRowProps = {
  // Leading thumbnail size in px, or false for none.
  leading?: number | false;
  leadingShape?: 'circle' | 'square';
  title?: TypographyVariant;
  subtitle?: TypographyVariant | false;
  // Trailing value width in px, or false for none.
  trailing?: number | false;
  style?: StyleProp<ViewStyle>;
};

// Generic list row placeholder; feature rows pass their own frame so loading and loaded rows match.
export function SkeletonRow({ leading = 44, leadingShape = 'circle', title = 'bodyStrong', subtitle = 'footnote', trailing = 56, style }: SkeletonRowProps) {
  const theme = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, minHeight: 64 }, style]}>
      {leading ? leadingShape === 'circle' ? <Skeleton circle={leading} /> : <Skeleton width={leading} height={leading} radius={theme.radius.md} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <SkeletonLine variant={title} width="70%" />
        {subtitle ? <SkeletonLine variant={subtitle} width="45%" /> : null}
      </View>
      {trailing ? <SkeletonLine variant={title} width={trailing} /> : null}
    </View>
  );
}

export type SkeletonLineProps = { variant?: TypographyVariant; width?: DimensionValue; lines?: number; lastWidth?: DimensionValue; align?: 'start' | 'center' };

// Text-shaped placeholder: every line takes the scaled line box of `variant`, so it is as tall as the copy it stands in for.
export function SkeletonLine({ variant = 'body', width = '100%', lines = 1, lastWidth = '60%', align = 'start' }: SkeletonLineProps) {
  const m = useTextMetrics(variant);
  const bar = Math.max(6, Math.round(m.fontSize * m.scale * 0.7));
  return (
    <View style={{ alignSelf: 'stretch' }}>
      {Array.from({ length: lines }, (_, i) => (
        <View key={i} testID="skeleton-line" style={{ height: m.lineBox, justifyContent: 'center', alignItems: align === 'center' ? 'center' : 'flex-start' }}>
          <Skeleton width={lines > 1 && i === lines - 1 ? lastWidth : width} height={bar} radius="xs" />
        </View>
      ))}
    </View>
  );
}
