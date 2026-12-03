import { View } from 'react-native';

import { AnimatedNumber, ProgressBar, Text, useTheme } from '@/design-system';
import { currencySymbol, formatMoney, type Money } from '@/services';

export type EarningsHeroProps = { label: string; amount: Money; caption?: string; goal?: { done: number; trips: number; bonus: Money } };

export function EarningsHero({ label, amount, caption, goal }: EarningsHeroProps) {
  const { spacing } = useTheme();
  const left = goal ? Math.max(0, goal.trips - goal.done) : 0;
  return (
    <View style={{ gap: spacing.md }} accessible accessibilityLabel={`${label} ${formatMoney(amount)}`}>
      <View style={{ gap: spacing.xs }}>
        <Text variant="overline" color="textSubtle" uppercase>
          {label}
        </Text>
        <AnimatedNumber value={amount.amount} decimals={2} prefix={currencySymbol(amount.currency)} variant="display" duration={1100} />
        {caption ? (
          <Text variant="subhead" color="textMuted">
            {caption}
          </Text>
        ) : null}
      </View>
      {goal ? (
        <View style={{ gap: spacing.sm }}>
          <ProgressBar value={goal.done / goal.trips} tone="success" accessibilityLabel="Trip bonus progress" />
          <Text variant="footnote" color="textMuted">
            {left > 0 ? `${left} more ${left === 1 ? 'trip' : 'trips'} unlocks a ${formatMoney(goal.bonus)} bonus` : `${formatMoney(goal.bonus)} bonus unlocked`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
