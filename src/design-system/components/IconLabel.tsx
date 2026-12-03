import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import type { ThemeColors } from '../create-theme';
import { useTextMetrics, type TextMetrics } from '../text-metrics';
import { useTheme } from '../theme';
import { spacing, type FontWeightToken, type SpacingToken, type TypographyVariant } from '../tokens';
import { Icon, resolveIconColor } from './Icon';
import { resolveTextColor, Text, type TextColor } from './Text';

export type IconLabelProps = {
  label: ReactNode;
  icon?: LucideIcon;
  trailingIcon?: LucideIcon;
  leading?: ReactNode;
  trailing?: ReactNode;
  variant?: TypographyVariant;
  weight?: FontWeightToken;
  color?: TextColor;
  tint?: string;
  iconColor?: keyof ThemeColors;
  iconTint?: string;
  iconSize?: number;
  strokeWidth?: number;
  gap?: SpacingToken;
  align?: 'center' | 'start';
  justify?: 'start' | 'center' | 'end';
  fill?: boolean;
  numberOfLines?: number;
  // Lets the label shrink to this scale when it still overflows `numberOfLines` (native only).
  minimumFontScale?: number;
  uppercase?: boolean;
  tabular?: boolean;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  testID?: string;
};

const justifyMap = { start: 'flex-start', center: 'center', end: 'flex-end' } as const;

// A box one text line tall (custom nodes may grow taller) that centres its content on the text's x-height, so icons line up on every platform and scale.
export function IconSlot({ metrics, children, grow }: { metrics: TextMetrics; children: ReactNode; grow?: boolean }) {
  return (
    <View style={{ [grow ? 'minHeight' : 'height']: metrics.lineBox, minWidth: metrics.iconSize, flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ transform: [{ translateY: metrics.iconOffset }] }}>{children}</View>
    </View>
  );
}

export function IconLabel({
  label,
  icon,
  trailingIcon,
  leading,
  trailing,
  variant = 'body',
  weight,
  color = 'text',
  tint,
  iconColor,
  iconTint,
  iconSize,
  strokeWidth,
  gap,
  align = 'center',
  justify = 'start',
  fill,
  numberOfLines,
  minimumFontScale,
  uppercase,
  tabular,
  style,
  labelStyle,
  testID,
}: IconLabelProps) {
  const { colors } = useTheme();
  const metrics = useTextMetrics(variant, weight);
  const textTint = tint ?? resolveTextColor(colors, color);
  const glyphTint = iconTint ?? (iconColor ? resolveIconColor(colors, iconColor) : textTint);
  const glyph = (g: LucideIcon) => <Icon icon={g} size={iconSize ?? metrics.iconSize} tint={typeof glyphTint === 'string' ? glyphTint : undefined} strokeWidth={strokeWidth ?? metrics.strokeWidth} />;
  const text =
    typeof label === 'string' || typeof label === 'number' ? (
      <Text
        variant={variant}
        weight={weight}
        numberOfLines={numberOfLines}
        adjustsFontSizeToFit={minimumFontScale !== undefined}
        minimumFontScale={minimumFontScale}
        uppercase={uppercase} tabular={tabular} style={[{ color: textTint, flexShrink: 1 }, fill && { flex: 1 }, labelStyle]}>
        {label}
      </Text>
    ) : (
      <View style={[{ flexShrink: 1 }, fill && { flex: 1 }]}>{label}</View>
    );
  return (
    <View
      testID={testID}
      style={[{ flexDirection: 'row', alignItems: align === 'start' ? 'flex-start' : 'center', justifyContent: justifyMap[justify], gap: spacing[gap ?? metrics.gap], minWidth: 0 }, fill && { alignSelf: 'stretch', width: '100%', flexShrink: 1 }, style]}
    >
      {leading ? <IconSlot metrics={metrics} grow>{leading}</IconSlot> : null}
      {icon ? <IconSlot metrics={metrics}>{glyph(icon)}</IconSlot> : null}
      {text}
      {trailingIcon ? <IconSlot metrics={metrics}>{glyph(trailingIcon)}</IconSlot> : null}
      {trailing ? <IconSlot metrics={metrics} grow>{trailing}</IconSlot> : null}
    </View>
  );
}
