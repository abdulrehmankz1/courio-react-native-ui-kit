import { useState } from 'react';

import { applyKey, type KeypadKey } from '@/design-system';
import { currencyDigits, type Currency } from '@/services';

export type AmountEntryOptions = { min?: number; max?: number; initial?: string; currency?: Currency };

export function useAmountEntry({ min = 1, max = 5000, initial = '', currency = 'USD' }: AmountEntryOptions = {}) {
  const decimals = currencyDigits(currency);
  const [text, setText] = useState(initial);
  const value = text === '' || text === '.' ? 0 : Number(text);
  const tooLow = text !== '' && value < min;
  const tooHigh = value > max;
  return {
    text,
    value,
    min,
    max,
    tooLow,
    tooHigh,
    valid: value >= min && value <= max,
    decimals,
    onKey: (key: KeypadKey) => setText((current) => (key === '.' && decimals === 0 ? current : applyKey(current, key, { maxLength: 7, decimals }))),
    set: (amount: number) => setText(Number.isInteger(amount) ? String(amount) : amount.toFixed(decimals)),
    clear: () => setText(''),
  };
}

export type AmountEntry = ReturnType<typeof useAmountEntry>;

export function groupInteger(text: string) {
  const [int, frac] = text.split('.');
  const grouped = (int || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return frac === undefined ? grouped : `${grouped}.${frac}`;
}
