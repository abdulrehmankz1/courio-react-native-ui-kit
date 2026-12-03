import { useMemo } from 'react';

import { currencyDigits, currencySymbol, formatMoney, moneyIn, type MoneyFormatOptions } from '@/services/format';
import type { Currency, Money } from '@/services/types';

import { usePreferencesStore } from './preferences';

export const useCurrency = (): Currency => usePreferencesStore((s) => s.currency);

export function moneyHelpers(currency: Currency) {
  return {
    currency,
    symbol: currencySymbol(currency),
    digits: currencyDigits(currency),
    money: (amount: number): Money => ({ amount, currency }),
    fromUsd: (usdAmount: number): Money => moneyIn(usdAmount, currency),
    format: (value: number | Money, opts?: MoneyFormatOptions) => formatMoney(typeof value === 'number' ? { amount: value, currency } : value, opts),
  };
}

// One money formatter bound to the currency the user picked in Settings.
export function useMoney(override?: Currency) {
  const selected = useCurrency();
  const currency = override ?? selected;
  return useMemo(() => moneyHelpers(currency), [currency]);
}
