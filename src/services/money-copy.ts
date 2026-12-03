import { formatMoney, moneyIn } from './format';
import type { Currency } from './types';

// Copy writes prices as {usd:12}; they render in the reader's currency at the demo rates.
const USD_TOKEN = /\{usd:(\d+(?:\.\d+)?)\}/g;

export function moneyCopy(text: string, currency: Currency): string {
  return text.replace(USD_TOKEN, (_, amount: string) => {
    const m = moneyIn(Number(amount), currency);
    return formatMoney(m, { decimals: Number.isInteger(m.amount) ? false : undefined });
  });
}

// Applies moneyCopy to every string in fixture data (promos, plans, rewards, FAQs).
export function localizeCopy<T>(value: T, currency: Currency): T {
  if (typeof value === 'string') return moneyCopy(value, currency) as T;
  if (Array.isArray(value)) return value.map((v: unknown) => localizeCopy(v, currency)) as T;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localizeCopy(v, currency)])) as T;
  return value;
}
