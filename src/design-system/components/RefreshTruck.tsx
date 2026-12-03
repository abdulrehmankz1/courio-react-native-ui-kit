import { RefreshControl, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { truckGeometry, TruckBody, Wheel } from '@/illustrations/loader';
import { useLoop, useTimingValue } from '@/motion';

import { withAlpha } from '../color';
import { isAndroid } from '../platform';
import { useTheme } from '../theme';
import { Text } from './Text';

const TRUCK_W = 64;
const SCALE = TRUCK_W / truckGeometry.viewBox[0];
const TRUCK_H = truckGeometry.viewBox[1] * SCALE;
const DASH = 18;

function SpinningWheel({ cx, cy, r, spin }: { cx: number; cy: number; r: number; spin: ReturnType<typeof useLoop> }) {
  const { illustration } = useTheme();
  const d = r * 2 * SCALE;
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 360}deg` }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: (cx - r) * SCALE, top: (cy - r) * SCALE, width: d, height: d }, style]}>
      <Wheel size={d} palette={illustration} />
    </Animated.View>
  );
}

export type RefreshTruckProps = {
  refreshing: boolean;
  label?: string;
  // Parent flex gap to cancel while closed, so the collapsed strip takes no space at all.
  collapseGap?: number;
};

export function RefreshTruck({ refreshing, label = 'Checking for updates', collapseGap = 0 }: RefreshTruckProps) {
  const { colors, spacing, illustration } = useTheme();
  const open = useTimingValue(refreshing ? 1 : 0, 'slow');
  const spin = useLoop({ duration: 600, enabled: refreshing });
  const road = useLoop({ duration: 420, enabled: refreshing });
  const bob = useLoop({ duration: 360, reverse: true, enabled: refreshing });
  const strip = useAnimatedStyle(() => ({ height: open.value * (TRUCK_H + spacing.xl), marginBottom: -collapseGap * (1 - open.value), opacity: open.value }));
  const truck = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(open.value, [0, 1], [-80, 0]) }, { translateY: -bob.value * 1.5 }] }));
  const dashes = useAnimatedStyle(() => ({ transform: [{ translateX: -road.value * DASH * 2 }] }));
  return (
    // Bottom-anchored: while the strip grows the row slides in whole from above instead of showing a sliced middle.
    <Animated.View testID="refresh-truck" style={[{ overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' }, strip]} accessibilityLiveRegion="polite" accessibilityLabel={refreshing ? label : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md, marginBottom: spacing.md }}>
        <View style={{ width: TRUCK_W * 2.2, height: TRUCK_H + 4, justifyContent: 'flex-end', overflow: 'hidden' }}>
          <Animated.View style={[{ flexDirection: 'row', gap: DASH, position: 'absolute', bottom: 0, left: 0 }, dashes]}>
            {Array.from({ length: 12 }, (_, i) => (
              <View key={i} style={{ width: DASH, height: 2, borderRadius: 1, backgroundColor: colors.lineStrong }} />
            ))}
          </Animated.View>
          <Animated.View style={[{ width: TRUCK_W, height: TRUCK_H, marginLeft: TRUCK_W * 0.6, marginBottom: 2 }, truck]}>
            <TruckBody width={TRUCK_W} palette={illustration} />
            {truckGeometry.wheels.map((w) => (
              <SpinningWheel key={w.cx} {...w} spin={spin} />
            ))}
          </Animated.View>
        </View>
        <Text variant="footnote" color="textMuted" style={{ marginBottom: spacing.xs }}>
          {label}
        </Text>
      </View>
    </Animated.View>
  );
}

// Parks Android's spinner far above the screen; a transparent colour alone still leaves its circle and shadow.
export const QUIET_REFRESH_OFFSET = -1000;

// Pull-to-refresh with no visible native indicator, so RefreshTruck is the only one.
export function useQuietRefreshControl(refreshing: boolean, onRefresh: () => void) {
  const { colors } = useTheme();
  const clear = withAlpha(colors.canvas, 0);
  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={clear}
      colors={[clear]}
      progressBackgroundColor={clear}
      progressViewOffset={isAndroid ? QUIET_REFRESH_OFFSET : undefined}
    />
  );
}
