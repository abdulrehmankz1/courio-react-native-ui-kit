import { useEffect, useRef } from 'react';
import { View } from 'react-native';

import { announce, ErrorText, useA11y } from '@/accessibility';
import { Chip, KeypadNumber, Text, useTheme } from '@/design-system';
import { currencySymbol, formatMoney, type Currency } from '@/services';

import { groupInteger, type AmountEntry as AmountEntryState } from '../use-amount-entry';

export type AmountEntryProps = {
  entry: AmountEntryState;
  currency?: Currency;
  quick?: readonly number[];
  helper?: string;
  quickLabel?: (amount: number) => string;
  extraChip?: { label: string; onPress: () => void };
  // Lead-in for the over-limit message, e.g. 'The most you can withdraw is'.
  maxLabel?: string;
};

export function AmountEntry({ entry, currency = 'USD', quick = [], helper, quickLabel, extraChip, maxLabel = 'The most you can enter is' }: AmountEntryProps) {
  const { spacing } = useTheme();
  const error = entry.tooHigh
    ? `${maxLabel} ${formatMoney({ amount: entry.max, currency }, { decimals: !Number.isInteger(entry.max) })}`
    : entry.tooLow
      ? `The minimum is ${formatMoney({ amount: entry.min, currency }, { decimals: false })}`
      : undefined;
  const empty = entry.text === '';
  const spoken = `Amount ${currencySymbol(currency)}${empty ? '0' : entry.text}`;
  const { screenReader } = useA11y();
  const lastText = useRef(entry.text);
  useEffect(() => {
    if (lastText.current === entry.text) return;
    lastText.current = entry.text;
    if (screenReader) announce(spoken, { priority: 'low', dedupe: false });
  }, [entry.text, screenReader, spoken]);
  return (
    <View style={{ gap: spacing.xl }}>
      <View style={{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.lg }}>
        {/* Symbol and digits read as one LTR amount, like formatMoney, in every language. */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: spacing.xs, direction: 'ltr' }}>
          <Text variant="title1" color={empty ? 'textSubtle' : 'text'} style={{ marginTop: spacing.sm }}>
            {currencySymbol(currency)}
          </Text>
          <Text variant="display" color={empty ? 'textSubtle' : 'text'} tabular numberOfLines={1} adjustsFontSizeToFit accessibilityLabel={spoken}>
            {empty ? '0' : groupInteger(entry.text)}
          </Text>
        </View>
        {error ? (
          <ErrorText field="Amount" style={{ textAlign: 'center', minHeight: 18 }}>
            {error}
          </ErrorText>
        ) : (
          <Text variant="subhead" color="textMuted" align="center" style={{ minHeight: 18 }}>
            {helper ?? ' '}
          </Text>
        )}
      </View>
      {quick.length || extraChip ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm }}>
          {quick.map((amount) => (
            <Chip key={amount} label={quickLabel?.(amount) ?? formatMoney({ amount, currency }, { decimals: false })} selected={entry.value === amount} onPress={() => entry.set(amount)} />
          ))}
          {extraChip ? <Chip label={extraChip.label} onPress={extraChip.onPress} /> : null}
        </View>
      ) : null}
      <KeypadNumber decimal={entry.decimals > 0} onKey={entry.onKey} />
    </View>
  );
}
