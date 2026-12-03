import { formatDate, formatDistance, formatDuration, formatMoney, formatNumber, formatPercent, formatPhone, formatRelative, formatTime, initials, maskCard, NOW } from '@/services';

describe('formatMoney', () => {
  it('formats the default currency with two decimals', () => {
    expect(formatMoney({ amount: 12.5, currency: 'USD' })).toBe('$12.50');
    expect(formatMoney({ amount: 0, currency: 'USD' })).toBe('$0.00');
  });

  it('drops cents for whole amounts from 1,000 unless decimals are requested', () => {
    expect(formatMoney({ amount: 1250, currency: 'USD' })).toBe('$1,250');
    expect(formatMoney({ amount: 1250.4, currency: 'USD' })).toBe('$1,250.40');
    expect(formatMoney({ amount: 999, currency: 'USD' })).toBe('$999.00');
    expect(formatMoney({ amount: 12.34, currency: 'USD' }, { decimals: false })).toBe('$12');
  });

  it('uses a typographic minus for negatives and supports explicit signs', () => {
    expect(formatMoney({ amount: -8.4, currency: 'USD' })).toBe('−$8.40');
    expect(formatMoney({ amount: 8.4, currency: 'USD' }, { sign: true })).toBe('+$8.40');
    expect(formatMoney({ amount: -8.4, currency: 'USD' }, { sign: 'in' })).toBe('+$8.40');
    expect(formatMoney({ amount: 8.4, currency: 'USD' }, { sign: 'out' })).toBe('−$8.40');
    expect(formatMoney({ amount: 0, currency: 'USD' }, { sign: true })).toBe('$0.00');
  });

  it('formats international currencies', () => {
    expect(formatMoney({ amount: 42, currency: 'EUR' })).toBe('€42.00');
    expect(formatMoney({ amount: 42, currency: 'GBP' })).toBe('£42.00');
    expect(formatMoney({ amount: 1500, currency: 'JPY' })).toBe('¥1,500');
    expect(formatMoney({ amount: 99.5, currency: 'AED' })).toMatch(/^AED\s?99\.50$/);
  });

  it('formats compact amounts', () => {
    expect(formatMoney({ amount: 1250, currency: 'USD' }, { compact: true })).toBe('$1.3K');
    expect(formatMoney({ amount: 12_000, currency: 'USD' }, { compact: true })).toBe('$12K');
    expect(formatMoney({ amount: 2_000_000, currency: 'USD' }, { compact: true })).toBe('$2M');
    expect(formatMoney({ amount: 640, currency: 'USD' }, { compact: true })).toBe('$640');
  });

  it('honours a locale', () => {
    expect(formatMoney({ amount: 1234.5, currency: 'EUR' }, { locale: 'de-DE' })).toMatch(/^1\.234,50\s?€$/);
  });
});

describe('number formatters', () => {
  it('groups thousands and keeps decimals', () => {
    expect(formatNumber(1234567)).toBe('1,234,567');
    expect(formatNumber(-1234.5, 1)).toBe('−1,234.5');
    expect(formatPercent(0.625)).toBe('63%');
    expect(formatPercent(0.625, 1)).toBe('62.5%');
  });

  it('formats durations and distances', () => {
    expect(formatDuration(0.2)).toBe('1 min');
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(60)).toBe('1 h');
    expect(formatDuration(135)).toBe('2 h 15 min');
    expect(formatDistance(0.42)).toBe('420 m');
    expect(formatDistance(6.1)).toBe('6.1 km');
    expect(formatDistance(5570)).toBe('5,570 km');
  });
});

describe('date formatters', () => {
  it('renders times and dates in the fixture display zone (UTC−5)', () => {
    expect(formatTime(NOW)).toBe('10:30 AM');
    expect(formatTime('2026-12-02T17:05:00Z')).toBe('12:05 PM');
    expect(formatTime('2026-12-02T05:00:00Z')).toBe('12:00 AM');
    expect(formatDate(NOW)).toBe('2 Dec');
    expect(formatDate(NOW, { weekday: true, year: true, time: true })).toBe('Wed, 2 Dec 2026 · 10:30 AM');
  });

  it('describes relative time against the fixed clock', () => {
    const shift = (minutes: number) => new Date(Date.parse(NOW) + minutes * 60_000).toISOString();
    expect(formatRelative(NOW)).toBe('just now');
    expect(formatRelative(shift(-5))).toBe('5 min ago');
    expect(formatRelative(shift(8))).toBe('in 8 min');
    expect(formatRelative(shift(-180))).toBe('3 h ago');
    expect(formatRelative(shift(-1440))).toBe('yesterday');
    expect(formatRelative(shift(1440))).toBe('tomorrow');
    expect(formatRelative(shift(-3 * 1440))).toBe('3 days ago');
    expect(formatRelative(shift(-10 * 1440))).toBe('22 Nov');
  });
});

describe('identity formatters', () => {
  it('formats phone numbers in international format per country', () => {
    expect(formatPhone('+1 347 555 0142')).toBe('+1 347 555 0142');
    expect(formatPhone('+447400123456')).toBe('+44 7400 123456');
    expect(formatPhone('+971501234567')).toBe('+971 50 123 4567');
    expect(formatPhone('+33 6 12 34 56 78')).toBe('+33 6 12 34 56 78');
  });

  it('masks cards and derives initials', () => {
    expect(maskCard('4242')).toBe('•••• 4242');
    expect(maskCard()).toBe('');
    expect(initials('Leila Haddad')).toBe('LH');
    expect(initials('Marco van der Berg')).toBe('MB');
    expect(initials('  cher ')).toBe('CH');
    expect(initials('')).toBe('');
  });
});
