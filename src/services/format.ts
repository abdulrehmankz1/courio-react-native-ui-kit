import { DAY_MS, MINUTE_MS, nowIso, wallClock } from './time';
import type { Currency, ISODate, Money } from './types';

const SYMBOL: Record<Currency, string> = {
  USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SGD: 'S$', JPY: '¥', CAD: 'CA$', AUD: 'A$', PKR: 'Rs ',
};

const ZERO_DECIMAL: Currency[] = ['JPY'];

export const DEFAULT_LOCALE = 'en-US';

const group = (n: number, decimals: number) => {
  const [int, frac = ''] = n.toFixed(decimals).split('.');
  return { grouped: int.replace(/\B(?=(\d{3})+(?!\d))/g, ','), frac };
};

const scale = (v: number, whole: boolean) => (whole ? Math.round(v) : Math.round(v * 10) / 10);

// Rounds before choosing the unit, so 999,950 reads 1M and never 1000K.
const compactNumber = (n: number) => {
  if (Math.round(n) < 1_000) return String(Math.round(n));
  const k = scale(n / 1_000, n >= 10_000);
  if (k < 1_000) return `${k}K`;
  const m = scale(n / 1_000_000, n >= 10_000_000);
  return m < 1_000 ? `${m}M` : `${scale(n / 1_000_000_000, false)}B`;
};

const intlCache = new Map<string, Intl.NumberFormat | null>();

const getIntl = (currency: Currency, digits: number, locale: string) => {
  const key = `${locale}|${currency}|${digits}`;
  if (!intlCache.has(key)) {
    try {
      if (typeof Intl === 'undefined' || typeof Intl.NumberFormat !== 'function') throw new Error('Intl unavailable');
      intlCache.set(key, new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits }));
    } catch {
      intlCache.set(key, null);
    }
  }
  return intlCache.get(key) ?? null;
};

export type MoneyFormatOptions = { compact?: boolean; sign?: boolean | 'in' | 'out'; decimals?: boolean; locale?: string };

export const currencyDigits = (currency: Currency) => (ZERO_DECIMAL.includes(currency) ? 0 : 2);

export const isCurrency = (code: unknown): code is Currency => typeof code === 'string' && Object.hasOwn(SYMBOL, code);

// An unknown code (a stale link, a new currency) prints as its ISO code instead of throwing.
const symbolOf = (currency: Currency) => SYMBOL[currency] ?? `${currency} `;

export const currencySymbol = (currency: Currency) => symbolOf(currency).trim();

// Prefix and decimals for count-up numbers, so animated amounts match formatMoney.
export const amountProps = (currency: Currency) => ({ prefix: symbolOf(currency), decimals: currencyDigits(currency) });

export const CURRENCIES = Object.keys(SYMBOL) as Currency[];

export const CURRENCY_NAME: Record<Currency, string> = {
  USD: 'US dollar', EUR: 'Euro', GBP: 'British pound', AED: 'UAE dirham', SGD: 'Singapore dollar', JPY: 'Japanese yen', CAD: 'Canadian dollar', AUD: 'Australian dollar', PKR: 'Pakistani rupee',
};

// Static demo rates (units per 1 USD) so quotes can be shown in any currency without a rates API.
export const FX_PER_USD: Record<Currency, number> = { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, SGD: 1.34, JPY: 151, CAD: 1.36, AUD: 1.52, PKR: 278 };

// The one rounding rule for money: major units, rounded to the currency's digits (0 for JPY, otherwise 2).
export const roundTo = (amount: number, currency: Currency, digits = currencyDigits(currency)) => {
  const f = 10 ** digits;
  const out = Math.round(Math.abs(amount) * f) / f;
  return amount < 0 && out > 0 ? -out : out;
};

export const convertUsd = (amount: number, to: Currency): number => roundTo(amount * FX_PER_USD[to], to);

export const convertMoney = (m: Money, to: Currency): Money => {
  if (m.currency === to || !isCurrency(m.currency) || !isCurrency(to)) return m;
  return { amount: roundTo((m.amount / FX_PER_USD[m.currency]) * FX_PER_USD[to], to), currency: to };
};

export const moneyIn = (usdAmount: number, currency: Currency): Money => ({ amount: convertUsd(usdAmount, currency), currency });

export function formatMoney(m: Money, opts: MoneyFormatOptions = {}): string {
  const baseDigits = currencyDigits(m.currency);
  const whole = opts.decimals === false || (opts.decimals === undefined && baseDigits > 0 && Number.isInteger(m.amount) && Math.abs(m.amount) >= 1000);
  const digits = whole ? 0 : baseDigits;
  const rounded = roundTo(m.amount, m.currency, opts.compact ? 2 : digits);
  const abs = Math.abs(rounded);
  const negative = opts.sign === 'out' || (opts.sign !== 'in' && rounded < 0);
  const positive = opts.sign === 'in' || (opts.sign === true && rounded > 0);
  const prefix = negative ? '−' : positive ? '+' : '';
  const symbol = symbolOf(m.currency);
  if (opts.compact) return `${prefix}${symbol}${compactNumber(abs)}`;
  const intl = isCurrency(m.currency) ? getIntl(m.currency, digits, opts.locale ?? DEFAULT_LOCALE) : null;
  if (intl) {
    const parts = intl.formatToParts(abs);
    // Intl spaces alphabetic codes ("SGD 1.00"); the shared symbol decides the spacing when it leads the number.
    const out = parts.map((p, i) => {
      if (p.type === 'currency') return symbol.trim();
      if (p.type !== 'literal') return p.value;
      return parts[i - 1]?.type === 'currency' && i === 1 ? (symbol.endsWith(' ') ? ' ' : '') : p.value.replace(/ /g, ' ');
    });
    return `${prefix}${out.join('')}`;
  }
  const { grouped, frac } = group(abs, digits);
  return `${prefix}${symbol}${digits ? `${grouped}.${frac}` : grouped}`;
}

export const formatNumber = (n: number, decimals = 0) => {
  const rounded = Math.round(Math.abs(n) * 10 ** decimals) / 10 ** decimals;
  const { grouped, frac } = group(rounded, decimals);
  const sign = n < 0 && rounded > 0 ? '−' : '';
  return decimals > 0 ? `${sign}${grouped}.${frac}` : `${sign}${grouped}`;
};

export const formatPercent = (ratio: number, decimals = 0) => `${(ratio * 100).toFixed(decimals)}%`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const local = (iso: ISODate) => wallClock(iso);

// Minutes after midnight as a 12-hour clock; dropZeroMinutes turns "9:00 AM" into "9 AM".
export function formatClockMinutes(minutes: number, opts: { dropZeroMinutes?: boolean } = {}): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const mm = opts.dropZeroMinutes && m === 0 ? '' : `:${String(m).padStart(2, '0')}`;
  return `${h12}${mm} ${h < 12 ? 'AM' : 'PM'}`;
}

export function formatTime(iso: ISODate): string {
  const d = local(iso);
  return formatClockMinutes(d.getUTCHours() * 60 + d.getUTCMinutes());
}

export function formatDate(iso: ISODate, opts: { weekday?: boolean; year?: boolean; time?: boolean } = {}): string {
  const d = local(iso);
  const parts = [`${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`];
  if (opts.year) parts[0] += ` ${d.getUTCFullYear()}`;
  if (opts.weekday) parts.unshift(`${DAYS[d.getUTCDay()]},`);
  let out = parts.join(' ');
  if (opts.time) out += ` · ${formatTime(iso)}`;
  return out;
}

export function formatRelative(iso: ISODate, from: ISODate = nowIso()): string {
  const diffMin = Math.round((Date.parse(iso) - Date.parse(from)) / MINUTE_MS);
  const abs = Math.abs(diffMin);
  const future = diffMin > 0;
  const wrap = (s: string) => (future ? `in ${s}` : `${s} ago`);
  if (abs < 1) return 'just now';
  if (abs < 60) return wrap(`${abs} min`);
  const hours = Math.round(abs / 60);
  if (hours < 24) return wrap(`${hours} h`);
  const days = Math.round(abs / 1440);
  if (days === 1) return future ? 'tomorrow' : 'yesterday';
  if (days < 7) return wrap(`${days} days`);
  return formatDate(iso);
}

export const formatDuration = (minutes: number) => {
  if (minutes < 60) return `${Math.max(1, Math.round(minutes))} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m ? `${h} h ${m} min` : `${h} h`;
};

export function formatDayLabel(iso: ISODate, now: ISODate = nowIso()): string {
  const day = formatDate(iso, { year: true });
  if (day === formatDate(now, { year: true })) return 'Today';
  if (day === formatDate(new Date(Date.parse(now) - DAY_MS).toISOString(), { year: true })) return 'Yesterday';
  return formatDate(iso, { weekday: true });
}

// Splits an ordered list into runs of items that share a key, such as one run per day.
export function groupConsecutive<T>(items: readonly T[], keyOf: (item: T) => string): { key: string; items: T[] }[] {
  const groups: { key: string; items: T[] }[] = [];
  for (const item of items) {
    const key = keyOf(item);
    const last = groups[groups.length - 1];
    if (last?.key === key) last.items.push(item);
    else groups.push({ key, items: [item] });
  }
  return groups;
}

export function formatTimer(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export const formatWeight = (kg: number) => `${kg % 1 === 0 ? kg : kg.toFixed(1)} kg`;

export const formatDistance = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : `${formatNumber(km, km < 100 ? 1 : 0)} km`);

export const maskCard = (last4?: string) => (last4 ? `•••• ${last4}` : '');

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
