import { NOW, formatDayLabel, getTransactions, type Transaction } from '@/services';

import { cardSchema, cvcLength, detectNetwork, formatCardNumber, formatExpiry, isExpiryValid, passesLuhn, previewCardNumber } from '../card-utils';
import { pointsHistory } from '../rewards-history';
import { sanitizeAmount, splitAmount } from '../split';
import { buildPeriods, inPeriod, periodRange, summarize } from '../statements';
import { groupByDay } from '../transactions';
import { groupInteger } from '../use-amount-entry';

describe('card utils', () => {
  test('detects networks', () => {
    expect(detectNetwork('4242 4242')).toBe('visa');
    expect(detectNetwork('5555')).toBe('mastercard');
    expect(detectNetwork('2221')).toBe('mastercard');
    expect(detectNetwork('3782')).toBe('amex');
    expect(detectNetwork('6011')).toBe('unknown');
    expect(cvcLength('amex')).toBe(4);
  });

  test('groups digits per network', () => {
    expect(formatCardNumber('4242424242424242999')).toBe('4242 4242 4242 4242');
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005');
    expect(previewCardNumber('4242')).toBe('4242 •••• •••• ••••');
  });

  test('luhn', () => {
    expect(passesLuhn('4242 4242 4242 4242')).toBe(true);
    expect(passesLuhn('4242 4242 4242 4241')).toBe(false);
    expect(passesLuhn('1234')).toBe(false);
  });

  test('expiry formatting and validity', () => {
    expect(formatExpiry('1')).toBe('1');
    expect(formatExpiry('3')).toBe('03/');
    expect(formatExpiry('1228')).toBe('12/28');
    const now = new Date('2026-12-02');
    expect(isExpiryValid('12/26', now)).toBe(true);
    expect(isExpiryValid('11/26', now)).toBe(false);
    expect(isExpiryValid('13/30', now)).toBe(false);
  });

  test('schema accepts a good card and flags bad fields', () => {
    const good = { number: '4242 4242 4242 4242', holder: 'Leila Haddad', expiry: '12/40', cvc: '123' };
    expect(cardSchema.safeParse(good).success).toBe(true);
    const bad = cardSchema.safeParse({ ...good, number: '4242 4242 4242 4241', cvc: '12' });
    expect(bad.success).toBe(false);
    const amex = cardSchema.safeParse({ number: '3782 822463 10005', holder: 'Sam', expiry: '12/40', cvc: '123' });
    expect(amex.success).toBe(false);
    const digits = cardSchema.safeParse({ ...good, holder: '1324' });
    expect(digits.success ? [] : digits.error.issues.map((i) => i.message)).toContain('Names on cards don’t contain numbers');
  });
});

describe('transactions', () => {
  test('labels days relative to now', () => {
    expect(formatDayLabel(NOW)).toBe('Today');
    expect(formatDayLabel('2026-12-01T10:00:00-05:00')).toBe('Yesterday');
    expect(formatDayLabel('2026-11-20T10:00:00-05:00')).toMatch(/Nov/);
  });

  test('groups fixtures newest first', async () => {
    const groups = groupByDay(await getTransactions());
    expect(groups[0].label).toBe('Today');
    expect(groups.flatMap((g) => g.items)).toHaveLength(16);
    const keys = groups.map((g) => g.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('statements and rewards', () => {
  test('periods and summary', async () => {
    const txs = await getTransactions();
    const [dec, nov, oct] = buildPeriods();
    expect(dec.label).toBe('December 2026');
    expect(txs.filter((t) => inPeriod(t, dec)).length).toBeGreaterThan(0);
    expect(txs.filter((t) => inPeriod(t, oct))).toHaveLength(0);
    const s = summarize(txs.filter((t) => inPeriod(t, nov)));
    expect(s.net).toBeCloseTo(s.moneyIn - s.moneyOut);
  });

  test('periods follow the wall clock of the zone, not UTC', () => {
    const offsetIn = (timeZone: string) => (at: number) => {
      const part = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' }).formatToParts(at).find((p) => p.type === 'timeZoneName')?.value ?? 'GMT';
      const m = /([+-])(\d\d):(\d\d)/.exec(part);
      return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0;
    };
    const instant = '2026-12-01T01:00:00.000Z';
    const newYork = buildPeriods(instant, 2, offsetIn('America/New_York'));
    const karachi = buildPeriods(instant, 2, offsetIn('Asia/Karachi'));
    expect(newYork[0].label).toBe('November 2026');
    expect(karachi[0].label).toBe('December 2026');
    expect(new Date(newYork[0].start).toISOString()).toBe('2026-11-01T04:00:00.000Z');
    expect(new Date(newYork[0].end).toISOString()).toBe('2026-12-01T05:00:00.000Z');
    expect(new Date(karachi[0].start).toISOString()).toBe('2026-11-30T19:00:00.000Z');
    expect(periodRange(newYork[0], offsetIn('America/New_York'))).toBe('1 Nov – 30 Nov 2026');
    const lateNovember = { at: '2026-12-01T00:30:00.000Z' } as Transaction;
    expect(inPeriod(lateNovember, newYork[0])).toBe(true);
    expect(inPeriod(lateNovember, karachi[0])).toBe(true);
    expect(inPeriod(lateNovember, karachi[1])).toBe(false);
    expect(inPeriod(lateNovember, buildPeriods('2026-12-31T12:00:00.000Z', 1, offsetIn('America/New_York'))[0])).toBe(false);
  });

  test('points history only counts completed earnings', async () => {
    const history = pointsHistory(await getTransactions(), 20);
    expect(history.every((h) => h.points >= 1)).toBe(true);
    expect(history.find((h) => h.id === 'tx_02')).toBeUndefined();
  });
});

describe('amounts', () => {
  test('splits without losing cents', () => {
    expect(splitAmount(100, 3)).toEqual([33.34, 33.33, 33.33]);
    expect(splitAmount(100, 3).reduce((a, b) => a + b, 0)).toBeCloseTo(100);
    expect(splitAmount(10, 0)).toEqual([]);
  });

  test('sanitises and groups', () => {
    expect(sanitizeAmount('12a.345.6')).toBe('12.34');
    expect(groupInteger('1234567.5')).toBe('1,234,567.5');
    expect(groupInteger('')).toBe('0');
  });
});
