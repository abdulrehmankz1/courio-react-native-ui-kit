import type { LucideIcon } from 'lucide-react-native';
import { TrendingDown, TrendingUp } from 'lucide-react-native';
import { View } from 'react-native';

import { AnimatedNumber, Card, IconLabel, Tag, Text, useTheme, type CardVariant, type NumberFormatOptions } from '@/design-system';

export type StatCardProps = {
  label: string;
  value: number | string;
  format?: NumberFormatOptions;
  icon?: LucideIcon;
  delta?: { label: string; direction: 'up' | 'down'; good?: boolean };
  caption?: string;
  variant?: CardVariant;
  onPress?: () => void;
};

export function StatCard({ label, value, format, icon, delta, caption, variant = 'elevated', onPress }: StatCardProps) {
  const { spacing } = useTheme();
  const onPrimary = variant === 'primary';
  return (
    <Card variant={variant} onPress={onPress} accessibilityLabel={`${label}: ${value}`} style={{ flex: 1 }}>
      <View style={{ gap: spacing.sm }}>
        <IconLabel label={label} icon={icon} variant="subhead" color={onPrimary ? 'onPrimary' : 'textMuted'} numberOfLines={1} fill />
        {typeof value === 'number' ? (
          <AnimatedNumber value={value} variant="title1" color={onPrimary ? 'onPrimary' : 'text'} {...format} />
        ) : (
          <Text variant="title1" color={onPrimary ? 'onPrimary' : 'text'} tabular numberOfLines={1}>
            {value}
          </Text>
        )}
        {delta ? (
          <Tag
            label={delta.label}
            icon={delta.direction === 'up' ? TrendingUp : TrendingDown}
            tone={(delta.good ?? delta.direction === 'up') ? 'success' : 'danger'}
          />
        ) : caption ? (
          <Text variant="footnote" color={onPrimary ? 'onPrimary' : 'textSubtle'}>
            {caption}
          </Text>
        ) : null}
      </View>
    </Card>
  );
}
