import { Landmark, Zap } from 'lucide-react-native';
import { View } from 'react-native';

import { Card, Icon, Radio, Text, useTheme } from '@/design-system';
import { formatMoney, usd, type PayoutMethod } from '@/services';

export type PayoutMethodCardProps = { method: PayoutMethod; selected: boolean; fee: number; onSelect: () => void };

export function PayoutMethodCard({ method, selected, fee, onSelect }: PayoutMethodCardProps) {
  const { colors, spacing, radius } = useTheme();
  return (
    <Card
      variant={selected ? 'peach' : 'outlined'}
      padding="md"
      onPress={onSelect}
      accessibilityLabel={`${method.label} ${method.detail}, ${method.speed}, ${fee ? `fee ${formatMoney(usd(fee))}` : 'no fee'}`}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: selected ? colors.surface : colors.sunken, alignItems: 'center', justifyContent: 'center' }}>
          <Icon icon={method.kind === 'card' ? Zap : Landmark} color={selected ? 'primary' : 'textMuted'} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="headline" numberOfLines={1}>{`${method.label} ${method.detail}`}</Text>
          <Text variant="subhead" color="textMuted" numberOfLines={1}>
            {method.speed}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: spacing.xs }}>
          <Radio selected={selected} onPress={onSelect} accessibilityLabel={`Select ${method.label}`} />
          <Text variant="footnote" color={fee ? 'textMuted' : 'success'} weight="semibold">
            {fee ? `${formatMoney(usd(fee))} fee` : 'Free'}
          </Text>
        </View>
      </View>
    </Card>
  );
}
