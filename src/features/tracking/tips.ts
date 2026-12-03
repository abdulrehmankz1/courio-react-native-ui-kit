import { currencyDigits, type Currency } from '@/services';

const PRESETS: Partial<Record<Currency, readonly number[]>> = { AED: [5, 10, 20], JPY: [300, 500, 800], PKR: [200, 300, 500] };
const MAX_TIP: Partial<Record<Currency, number>> = { AED: 400, JPY: 15000, PKR: 20000 };

export const tipPresets = (currency: Currency): readonly number[] => PRESETS[currency] ?? [2, 3, 5];

export const maxTip = (currency: Currency) => MAX_TIP[currency] ?? 100;

export function parseTip(input: string, currency: Currency): { amount: number; error?: string } {
  const clean = input.replace(',', '.').trim();
  if (!clean) return { amount: 0, error: 'Enter an amount' };
  const amount = Number(clean);
  if (!Number.isFinite(amount) || amount <= 0) return { amount: 0, error: 'Enter an amount above zero' };
  if (amount > maxTip(currency)) return { amount: 0, error: `Tips are capped at ${maxTip(currency)} ${currency}` };
  const factor = 10 ** currencyDigits(currency);
  return { amount: Math.round(amount * factor) / factor };
}
