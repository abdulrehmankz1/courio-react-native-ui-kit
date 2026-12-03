import { clockNow, MINUTE_MS } from '../time';
import type { Currency, Money } from '../types';

// Fixture anchor: the app clock when the data loads, so demo records sit around the real "now".
export const NOW = new Date(clockNow()).toISOString();

const NOW_MS = Date.parse(NOW);

export const minutesFromNow = (min: number) => new Date(NOW_MS + min * MINUTE_MS).toISOString();
export const hoursFromNow = (h: number) => minutesFromNow(h * 60);
export const daysFromNow = (d: number) => minutesFromNow(d * 1440);

export const money = (amount: number, currency: Currency = 'USD'): Money => ({ amount, currency });
export const usd = (amount: number): Money => money(amount, 'USD');
export const eur = (amount: number): Money => money(amount, 'EUR');
export const gbp = (amount: number): Money => money(amount, 'GBP');
export const aed = (amount: number): Money => money(amount, 'AED');
