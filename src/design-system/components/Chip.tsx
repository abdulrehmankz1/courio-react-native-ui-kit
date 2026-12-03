import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { useA11y } from '@/accessibility/use-a11y';
import { useTimingValue } from '@/motion';

import { useTextMetrics } from '../text-metrics';
import { useTheme } from '../theme';
import { layout } from '../tokens';
import { toneIcons, useToneColors, type Tone } from './Badge';
import { IconLabel } from './IconLabel';
import { PressableScale } from './PressableScale';
import { Skeleton } from './Skeleton';

export type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: LucideIcon;
  disabled?: boolean;
  size?: 'sm' | 'md';
};

export function Chip({ label, selected = false, onPress, icon, disabled, size = 'md' }: ChipProps) {
  const { colors, spacing, radius, layout: touch } = useTheme();
  const t = useTimingValue(selected ? 1 : 0, 'fast');
  const animated = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.primarySoft]),
    borderColor: interpolateColor(t.value, [0, 1], [colors.line, colors.primaryStrong]),
  }));
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      haptic="selection"
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: !!disabled }}
      accessibilityLabel={label}
      style={{ borderRadius: radius.pill, overflow: 'hidden' }}
    >
      <Animated.View
        style={[
          {
            minHeight: size === 'sm' ? touch.minTouch - 8 : touch.minTouch - 4,
            paddingHorizontal: size === 'sm' ? spacing.md : spacing.lg,
            borderRadius: radius.pill,
            borderWidth: layout.borderWidth,
            justifyContent: 'center',
          },
          animated,
        ]}
      >
        <IconLabel label={label} icon={icon} variant={size === 'sm' ? 'subhead' : 'callout'} weight="semibold" color={selected ? 'primary' : 'text'} iconColor={selected ? 'primary' : 'textMuted'} numberOfLines={1} />
      </Animated.View>
    </PressableScale>
  );
}

export type TagProps = { label: string; tone?: Tone; icon?: LucideIcon; variant?: 'soft' | 'solid' | 'outline'; accessibilityLabel?: string };

// With "status icons" on, status tones always pair their colour with a shape (never colour alone).
export function Tag({ label, tone = 'primary', icon, variant = 'soft', accessibilityLabel }: TagProps) {
  const { spacing, radius } = useTheme();
  const { statusIcons } = useA11y();
  const t = useToneColors(tone);
  const glyph = icon ?? (statusIcons ? toneIcons[tone] : undefined);
  const bg = variant === 'solid' ? t.solid : variant === 'soft' ? t.soft : 'transparent';
  const fg = variant === 'solid' ? t.on : t.fg;
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? label}
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.sm + 2,
        paddingVertical: spacing.xs,
        borderRadius: radius.pill,
        backgroundColor: bg,
        borderWidth: variant === 'outline' ? layout.borderWidth : 0,
        borderColor: t.fg,
      }}
    >
      <IconLabel label={label} icon={glyph} variant="footnote" weight="semibold" tint={fg} numberOfLines={1} />
    </View>
  );
}

// Loading twin of Tag: same pill padding around one footnote line.
export function TagSkeleton({ width = 80 }: { width?: number }) {
  const { spacing, radius } = useTheme();
  const m = useTextMetrics('footnote');
  return <Skeleton width={width} height={m.lineBox + spacing.xs * 2} radius={radius.pill} />;
}

// Loading twin of a selectable Chip.
export function ChipSkeleton({ width = 80 }: { width?: number }) {
  const { layout } = useTheme();
  return <Skeleton width={width} height={layout.minTouch - 4} radius="pill" />;
}
