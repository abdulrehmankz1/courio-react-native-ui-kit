import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Button, Card, Icon, Switch, Text, useTheme } from '@/design-system';

export type OptionToggleProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
  price?: string;
  link?: { label: string; onPress: () => void };
};

// One toggle-card style everywhere: the tile and border stay constant, only the switch shows state.
export function OptionToggle({ icon, title, description, value, onChange, price, link }: OptionToggleProps) {
  const { colors, spacing, radius } = useTheme();
  return (
    <Card variant="outlined" padding="lg">
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
        <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon icon={icon} size="md" color="primary" />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong">
            {title}
            {price ? (
              <Text variant="subhead" color="textMuted">
                {'  '}
                {price}
              </Text>
            ) : null}
          </Text>
          <Text variant="footnote" color="textMuted">
            {description}
          </Text>
        </View>
        <Switch label={title} value={value} onValueChange={onChange} />
      </View>
      {link ? (
        <View style={{ marginTop: spacing.sm, marginStart: 40 + spacing.md - spacing.lg }}>
          <Button label={link.label} variant="ghost" size="sm" fullWidth={false} onPress={link.onPress} />
        </View>
      ) : null}
    </Card>
  );
}
