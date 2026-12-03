import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  isSupportedCountry,
  isValidPhoneNumber,
  Metadata,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js/min';
import metadata from 'libphonenumber-js/min/metadata';
import examples from 'libphonenumber-js/mobile/examples';
import { z } from 'zod';

import { COUNTRY_NAMES } from './phone-country-names';
import { digitsOnly } from './validation';

export type PhoneCountryCode = CountryCode;

export type PhoneCountry = { code: PhoneCountryCode; name: string; dialCode: string; flag: string };

export type PhoneDetails = {
  // E.164 (`+971501234567`), or '' when nothing is entered.
  e164: string;
  national: string;
  international: string;
  country: PhoneCountryCode;
  valid: boolean;
  possible: boolean;
};

// What the field shows plus the parsed number.
export type PhoneInputState = PhoneDetails & { text: string; digits: string };

export const FALLBACK_COUNTRY: PhoneCountryCode = 'US';

const INTERNATIONAL = /^[\s(]*(\+|00)/;

export const isPhoneCountry = (code: string | undefined): code is PhoneCountryCode => !!code && isSupportedCountry(code);

export const dialCode = (country: PhoneCountryCode) => `+${getCountryCallingCode(country)}`;

export const flagEmoji = (country: string) => String.fromCodePoint(...[...country.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));

let displayNames: Intl.DisplayNames | null | undefined;
export function countryName(country: PhoneCountryCode): string {
  if (displayNames === undefined) {
    try {
      displayNames = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
    } catch {
      displayNames = null;
    }
  }
  try {
    const name = displayNames?.of(country);
    if (name && name !== country) return name;
  } catch {}
  return COUNTRY_NAMES[country] ?? country;
}

let countryList: PhoneCountry[] | undefined;
export function phoneCountries(): readonly PhoneCountry[] {
  countryList ??= getCountries()
    .map((code) => ({ code, name: countryName(code), dialCode: dialCode(code), flag: flagEmoji(code) }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return countryList;
}

export const findPhoneCountry = (code: PhoneCountryCode): PhoneCountry =>
  phoneCountries().find((c) => c.code === code) ?? { code, name: countryName(code), dialCode: dialCode(code), flag: flagEmoji(code) };

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function searchPhoneCountries(query: string, list: readonly PhoneCountry[] = phoneCountries()): readonly PhoneCountry[] {
  const q = fold(query.trim());
  if (!q) return list;
  const digits = digitsOnly(q);
  return list.filter((c) => fold(c.name).includes(q) || c.code.toLowerCase() === q || (digits.length > 0 && digits === q.replace(/^\+/, '') && c.dialCode.slice(1).startsWith(digits)));
}

const regionOf = (locale: string | undefined) => {
  const parts = (locale ?? '').split(/[-_@.]/).slice(1);
  return parts.find((p) => /^[A-Za-z]{2}$/.test(p))?.toUpperCase();
};

// Device region from the locale, falling back to the US.
export function defaultCountry(locales?: readonly (string | undefined)[]): PhoneCountryCode {
  const list = locales ?? [readLocale(), typeof navigator === 'undefined' ? undefined : navigator.language];
  for (const locale of list) {
    const region = regionOf(locale);
    if (isPhoneCountry(region)) return region;
  }
  return FALLBACK_COUNTRY;
}

function readLocale(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    return undefined;
  }
}

const maxCache = new Map<PhoneCountryCode, number>();
// Longest national significant number the country allows.
export function maxNationalDigits(country: PhoneCountryCode): number {
  let max = maxCache.get(country);
  if (max === undefined) {
    const m = new Metadata();
    m.selectNumberingPlan(country);
    max = Math.max(...(m.numberingPlan?.possibleLengths() ?? [15]));
    maxCache.set(country, max);
  }
  return max;
}

// TextInput maxLength safety net: digits, trunk prefix and separators.
export const phoneMaxLength = (country: PhoneCountryCode) => maxNationalDigits(country) + 12;

function nationalOf(digits: string, country: PhoneCountryCode): string {
  if (!digits) return '';
  const typer = new AsYouType(country);
  typer.input(digits);
  return typer.getNumber()?.nationalNumber ?? '';
}

// Drops digits past the country's longest number, or that would turn a valid number invalid.
export function capPhoneDigits(digits: string, country: PhoneCountryCode): string {
  const max = maxNationalDigits(country);
  let out = '';
  let wasValid = false;
  for (const d of digits) {
    const next = out + d;
    if (nationalOf(next, country).length > max) break;
    const valid = isValidPhoneNumber(next, country);
    if (wasValid && !valid) break;
    out = next;
    wasValid = valid;
  }
  return out;
}

function formatDigits(digits: string, nsn: string, country: PhoneCountryCode): string {
  if (!digits) return '';
  if (digits.length > nsn.length) return new AsYouType(country).input(digits);
  const cc = getCountryCallingCode(country);
  return new AsYouType(country).input(`+${cc}${digits}`).replace(`+${cc}`, '').trim();
}

function build(country: PhoneCountryCode, rawDigits: string): PhoneInputState {
  const digits = capPhoneDigits(rawDigits, country);
  const nsn = nationalOf(digits, country);
  const text = formatDigits(digits, nsn, country);
  const e164 = nsn ? `+${getCountryCallingCode(country)}${nsn}` : '';
  const parsed = e164 ? parsePhoneNumberFromString(e164) : undefined;
  return {
    text,
    digits,
    e164,
    country,
    national: parsed?.formatNational() ?? text,
    international: parsed ? parsed.formatInternational() : e164,
    valid: parsed?.isValid() ?? false,
    possible: parsed?.isPossible() ?? false,
  };
}

function pickCountry(callingCode: string, nsn: string, current: PhoneCountryCode, detected: PhoneCountryCode | undefined): PhoneCountryCode {
  if (getCountryCallingCode(current) === callingCode) return current;
  const candidates = (metadata.country_calling_codes[callingCode] ?? []).filter(isPhoneCountry);
  return candidates.find((c) => isValidPhoneNumber(nsn, c)) ?? detected ?? candidates[0] ?? current;
}

// Parses typed or pasted text (`+971 50…`, `0044…`, `(415) 555-2671`, trunk `0`) for the selected country.
export function parsePhoneInput(raw: string, country: PhoneCountryCode): PhoneInputState {
  const match = INTERNATIONAL.exec(raw);
  if (!match) return build(country, digitsOnly(raw));
  const digits = digitsOnly(raw.slice(match.index + match[0].length));
  const typer = new AsYouType();
  typer.input(`+${digits}`);
  const callingCode = typer.getCallingCode();
  if (!callingCode) {
    const text = `+${digits}`;
    return { text, digits: '', e164: digits ? text : '', national: '', international: text, country, valid: false, possible: false };
  }
  const nsn = digits.slice(callingCode.length);
  return build(pickCountry(callingCode, nsn, country, typer.getCountry()), nsn);
}

// Like `parsePhoneInput`, but deleting a separator also deletes the digit before it.
export function editPhoneInput(prevText: string, nextText: string, country: PhoneCountryCode): PhoneInputState {
  const prevDigits = digitsOnly(prevText);
  if (nextText.length < prevText.length && prevDigits && digitsOnly(nextText) === prevDigits) {
    let i = 0;
    while (i < nextText.length && nextText[i] === prevText[i]) i++;
    const k = digitsOnly(prevText.slice(0, i)).length;
    if (k > 0) {
      const plus = INTERNATIONAL.test(nextText) && nextText.trim().startsWith('+') ? '+' : '';
      return parsePhoneInput(plus + prevDigits.slice(0, k - 1) + prevDigits.slice(k), country);
    }
  }
  return parsePhoneInput(nextText, country);
}

// Field state for a stored value (E.164 or loosely formatted).
export function phoneFromValue(value: string | null | undefined, fallback: PhoneCountryCode): PhoneInputState {
  const v = (value ?? '').trim();
  if (!v) return build(fallback, '');
  if (INTERNATIONAL.test(v)) return parsePhoneInput(v, fallback);
  const parsed = parsePhoneNumberFromString(v, fallback);
  return parsed?.country ? build(parsed.country, parsed.nationalNumber) : parsePhoneInput(v, fallback);
}

// National-format example (without trunk prefix) for placeholders.
export function phoneExample(country: PhoneCountryCode): string {
  const example = getExampleNumber(country, examples);
  return example ? example.formatInternational().replace(`+${example.countryCallingCode}`, '').trim() : '';
}

export function isValidPhone(value: string | null | undefined): boolean {
  const v = (value ?? '').trim();
  return !!v && !!parsePhoneNumberFromString(v.startsWith('00') ? `+${v.slice(2)}` : v)?.isValid();
}

// Display format for stored numbers: international (`+971 50 123 4567`) or national.
export function formatPhone(value: string, style: 'international' | 'national' = 'international'): string {
  const v = value.trim();
  const parsed = parsePhoneNumberFromString(v.startsWith('00') ? `+${v.slice(2)}` : v);
  if (!parsed) return v;
  return style === 'national' ? parsed.formatNational() : parsed.formatInternational();
}

export const phoneSchema = z.string().trim().min(1, 'Enter a phone number').refine(isValidPhone, 'Enter a valid phone number for the selected country');

export const optionalPhoneSchema = z
  .string()
  .trim()
  .refine((v) => v === '' || isValidPhone(v), 'Enter a valid phone number for the selected country');
