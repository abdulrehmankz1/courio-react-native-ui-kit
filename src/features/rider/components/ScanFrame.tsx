import { Check, QrCode, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, ZoomIn } from 'react-native-reanimated';

import { Icon, PressableScale, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { springs, useLoop, useMotionOrNone, useReduceMotionMode } from '@/motion';

// Frame edge, shared with ScanFrameSkeleton.
export const SCAN_FRAME_SIZE = 216;
const SIZE = SCAN_FRAME_SIZE;
const ARM = 40;
const WEIGHT = 4;

const corners = [
  { top: 0, left: 0, borderTopWidth: WEIGHT, borderLeftWidth: WEIGHT, borderTopLeftRadius: 22 },
  { top: 0, right: 0, borderTopWidth: WEIGHT, borderRightWidth: WEIGHT, borderTopRightRadius: 22 },
  { bottom: 0, left: 0, borderBottomWidth: WEIGHT, borderLeftWidth: WEIGHT, borderBottomLeftRadius: 22 },
  { bottom: 0, right: 0, borderBottomWidth: WEIGHT, borderRightWidth: WEIGHT, borderBottomRightRadius: 22 },
] as const;

export type ScanFrameCopy = { icon: LucideIcon; action: string; done: string; prompt: string; hint: string };

export type ScanFrameProps = { scanned: boolean; code: string; onScan: () => void; copy?: ScanFrameCopy };

const scanCopy = (code: string): ScanFrameCopy => ({
  icon: QrCode,
  action: 'Scan parcel QR code',
  done: `Parcel ${code} matched`,
  prompt: 'Tap the frame to scan the parcel label',
  hint: 'Simulates scanning the parcel label',
});

// Tap-to-capture frame: scans the parcel label by default, or takes a hand-over photo with `copy`.
export function ScanFrame({ scanned, code, onScan, copy }: ScanFrameProps) {
  const text = copy ?? scanCopy(code);
  const { colors, spacing, radius } = useTheme();
  const mode = useReduceMotionMode();
  const motion = useMotionOrNone();
  const t = useLoop({ duration: 1800, reverse: true, enabled: !scanned });
  const line = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(t.value, [0, 1], [8, SIZE - 12]) }] }));
  const accent = scanned ? colors.success : colors.primary;
  return (
    <View style={{ alignItems: 'center', gap: spacing.lg }}>
      <PressableScale
        onPress={onScan}
        disabled={scanned}
        haptic="medium"
        scaleTo={0.97}
        accessibilityRole="button"
        accessibilityLabel={scanned ? text.done : text.action}
        accessibilityHint={text.hint}
        contentStyle={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center', borderRadius: radius.xl, backgroundColor: colors.sunken }}
      >
        {corners.map((c, i) => (
          <View key={i} style={[{ position: 'absolute', width: ARM, height: ARM, borderColor: accent }, c]} />
        ))}
        {scanned ? (
          <Animated.View entering={motion(ZoomIn.springify().damping(springs.bouncy.damping).stiffness(springs.bouncy.stiffness).reduceMotion(mode))} style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' }}>
            <Icon icon={Check} size={40} tint={colors.onPrimary} strokeWidth={3} />
          </Animated.View>
        ) : (
          <>
            <Icon icon={text.icon} size={72} color="textSubtle" />
            <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 16, right: 16, height: 3, borderRadius: 2, backgroundColor: colors.primaryStrong }, line]} />
          </>
        )}
      </PressableScale>
      <Text variant="callout" color={scanned ? 'success' : 'textMuted'} weight={scanned ? 'bold' : 'medium'} align="center">
        {scanned ? text.done : text.prompt}
      </Text>
    </View>
  );
}

export function ScanFrameSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: spacing.lg }}>
      <Skeleton width={SCAN_FRAME_SIZE} height={SCAN_FRAME_SIZE} radius="xl" />
      <SkeletonLine variant="callout" width="70%" align="center" />
    </View>
  );
}
