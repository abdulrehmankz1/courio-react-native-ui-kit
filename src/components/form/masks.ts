import { digitsOnly } from '@/services/validation';

export { digitsOnly };

export type CardScheme = 'visa' | 'mastercard' | 'amex' | 'unknown';

export function detectCardScheme(number: string): CardScheme {
  const d = digitsOnly(number);
  if (/^4/.test(d)) return 'visa';
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(d)) return 'mastercard';
  if (/^3[47]/.test(d)) return 'amex';
  return 'unknown';
}

export const cardNumberLength = (scheme: CardScheme) => (scheme === 'amex' ? 15 : 16);
export const cardGroups = (scheme: CardScheme): readonly number[] => (scheme === 'amex' ? [4, 6, 5] : [4, 4, 4, 4]);
export const cvcLength = (scheme: CardScheme) => (scheme === 'amex' ? 4 : 3);

// Groups digits 4-4-4-4 (Amex 4-6-5) and caps at the scheme length.
export function formatCardNumber(raw: string) {
  const scheme = detectCardScheme(raw);
  const d = digitsOnly(raw).slice(0, cardNumberLength(scheme));
  const out: string[] = [];
  let at = 0;
  for (const size of cardGroups(scheme)) {
    if (at >= d.length) break;
    out.push(d.slice(at, at + size));
    at += size;
  }
  return out.join(' ');
}

export const cardNumberMaxLength = (scheme: CardScheme) => cardNumberLength(scheme) + cardGroups(scheme).length - 1;

export function passesLuhn(number: string) {
  const d = digitsOnly(number);
  if (d.length < 13) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

export function cardNumberError(number: string): string | undefined {
  const d = digitsOnly(number);
  if (!d) return 'Enter your card number';
  const expected = cardNumberLength(detectCardScheme(d));
  if (d.length < expected) return `Card numbers have ${expected} digits`;
  if (!passesLuhn(d)) return 'Check the card number, it doesn’t look right';
  return undefined;
}

// MM/YY mask: auto slash after the month, backspace over the slash also drops the month digit. Bad months are left for `expiryError`.
export function formatExpiry(next: string, prev = '') {
  let d = digitsOnly(next).slice(0, 4);
  const deleting = next.length < prev.length;
  if (deleting && prev.endsWith('/') && digitsOnly(prev) === d) d = d.slice(0, -1);
  if (d.length >= 1 && Number(d[0]) > 1) d = `0${d}`.slice(0, 4);
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return d.length === 2 && !deleting ? `${d}/` : d;
}

export function expiryError(expiry: string, now = new Date()): string | undefined {
  const m = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!m) return 'Enter the expiry as MM/YY';
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return 'Months run from 01 to 12';
  const thisYear = now.getFullYear();
  if (year < thisYear || (year === thisYear && month < now.getMonth() + 1)) return 'This card has expired';
  if (year > thisYear + 20) return 'Check the expiry year';
  return undefined;
}

export const isExpiryValid = (expiry: string, now = new Date()) => !expiryError(expiry, now);

export const sanitizeCvc = (raw: string, brand: CardScheme) => digitsOnly(raw).slice(0, cvcLength(brand));

export function cvcError(cvc: string, brand: CardScheme): string | undefined {
  const expected = cvcLength(brand);
  if (!cvc) return 'Enter the security code';
  return /^\d+$/.test(cvc) && cvc.length === expected ? undefined : `Security code has ${expected} digits`;
}

export type PostalRule = { pattern: RegExp; example: string; numeric: boolean; maxLength: number };

const GENERIC_POSTAL: PostalRule = { pattern: /^[A-Z0-9][A-Z0-9 -]{1,9}$/, example: '', numeric: false, maxLength: 10 };

export const POSTAL_RULES: Readonly<Record<string, PostalRule | null>> = {
  US: { pattern: /^\d{5}(-\d{4})?$/, example: '11211', numeric: false, maxLength: 10 },
  GB: { pattern: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/, example: 'SW1A 1AA', numeric: false, maxLength: 8 },
  CA: { pattern: /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/, example: 'M5V 3L9', numeric: false, maxLength: 7 },
  DE: { pattern: /^\d{5}$/, example: '10115', numeric: true, maxLength: 5 },
  FR: { pattern: /^\d{5}$/, example: '75008', numeric: true, maxLength: 5 },
  IN: { pattern: /^[1-9]\d{5}$/, example: '400001', numeric: true, maxLength: 6 },
  AE: null,
  JP: { pattern: /^\d{3}-?\d{4}$/, example: '150-0001', numeric: false, maxLength: 8 },
  BR: { pattern: /^\d{5}-?\d{3}$/, example: '01310-100', numeric: false, maxLength: 9 },
  AU: { pattern: /^\d{4}$/, example: '2000', numeric: true, maxLength: 4 },
};

const countryKey = (country: string) => {
  const c = country.trim().toUpperCase();
  return c === 'UK' ? 'GB' : c;
};

// Rule for a country; null means the country has no postal codes (e.g. AE).
export const postalRule = (country: string): PostalRule | null => {
  const key = countryKey(country);
  return key in POSTAL_RULES ? POSTAL_RULES[key] : GENERIC_POSTAL;
};

export const sanitizePostal = (raw: string, country: string) => {
  const rule = postalRule(country);
  if (!rule) return '';
  const clean = raw.toUpperCase().replace(rule.numeric ? /\D/g : /[^A-Z0-9 -]/g, '');
  return clean.replace(/\s{2,}/g, ' ').slice(0, rule.maxLength);
};

export function postalError(value: string, country: string): string | undefined {
  const rule = postalRule(country);
  if (!rule) return undefined;
  const v = value.trim().toUpperCase();
  if (!v) return 'Enter the postal code';
  if (rule.pattern.test(v)) return undefined;
  return rule.example ? `Postal codes here look like ${rule.example}` : 'Check the postal code';
}

export type AmountOptions = { decimals?: number; maxIntegerDigits?: number };

// Keeps digits and one decimal separator ("," or "."), caps fraction digits and drops leading zeros.
export function sanitizeAmount(text: string, { decimals = 2, maxIntegerDigits = 9 }: AmountOptions = {}) {
  let t = text.replace(/[^\d.,]/g, '');
  if (t.includes('.')) t = t.replace(/,/g, '');
  else {
    const comma = /^(\d*),(\d*)$/.exec(t);
    t = comma && decimals > 0 && comma[2].length <= decimals ? `${comma[1]}.${comma[2]}` : t.replace(/,/g, '');
  }
  const [rawInt, ...rest] = t.split('.');
  const int = rawInt.replace(/^0+(?=\d)/, '').slice(0, maxIntegerDigits);
  if (!rest.length || decimals === 0) return int;
  return `${int || '0'}.${rest.join('').slice(0, decimals)}`;
}

export const parseAmount = (text: string) => {
  const n = Number(sanitizeAmount(text, { decimals: 6 }));
  return Number.isFinite(n) ? n : 0;
};

// Blur formatting: fixed currency precision without grouping, empty stays empty.
export const formatAmountInput = (text: string, decimals = 2) => (sanitizeAmount(text, { decimals }) === '' ? '' : parseAmount(text).toFixed(decimals));

export type AmountRules = { min?: number; max?: number; label?: string; format?: (n: number) => string };

export function amountError(text: string, { min = 0, max, label = 'an amount', format = String }: AmountRules = {}): string | undefined {
  if (!sanitizeAmount(text)) return `Enter ${label}`;
  const n = parseAmount(text);
  if (n <= 0 || n < min) return min > 0 ? `The minimum is ${format(min)}` : 'Enter an amount above zero';
  if (max !== undefined && n > max) return `The most you can enter is ${format(max)}`;
  return undefined;
}

// Numeric field (weight, dimensions) clamped to a decimal precision and integer length.
export const sanitizeMeasure = (text: string, decimals = 1, maxIntegerDigits = 3) => sanitizeAmount(text, { decimals, maxIntegerDigits });

export const sanitizeCoupon = (raw: string, maxLength = 20) => raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, maxLength);

export const sanitizeTracking = (raw: string, maxLength = 14) => raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, maxLength);

export const sanitizeDigits = (raw: string, maxLength: number) => digitsOnly(raw).slice(0, maxLength);

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
