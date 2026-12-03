import { amountProps, computeQuote, convertMoney, convertUsd, CURRENCIES, formatMoney, FX_PER_USD, moneyIn, PROTECTION } from '@/services';
import { moneyHelpers, useMoney, usePreferencesStore } from '@/store';
import { act, renderHook } from '@/test-utils';

afterEach(() => usePreferencesStore.setState({ currency: 'USD' }));

describe('formatMoney fallback', () => {
  it('formats with the symbol table when Intl.NumberFormat throws', () => {
    const spy = jest.spyOn(Intl, 'NumberFormat').mockImplementation(() => {
      throw new RangeError('unsupported');
    });
    expect(formatMoney({ amount: 1234.5, currency: 'EUR' }, { locale: 'xx-fallback' })).toBe('€1,234.50');
    expect(formatMoney({ amount: 1500, currency: 'JPY' }, { locale: 'xx-fallback' })).toBe('¥1,500');
    spy.mockRestore();
  });
});

describe('money and count-up parity', () => {
  it.each(CURRENCIES)('%s: formatMoney and amountProps use the same symbol and digits', (currency) => {
    const { prefix, decimals } = amountProps(currency);
    const amount = 1234.56;
    const shown = formatMoney({ amount, currency }, { decimals: decimals > 0 });
    const counted = `${prefix}${decimals ? '1,234.56' : '1,235'}`;
    expect(shown.replace(/\s/g, ' ')).toBe(counted.replace(/\s/g, ' '));
  });
});

describe('demo FX', () => {
  it('converts USD with currency digits', () => {
    expect(convertUsd(10, 'USD')).toBe(10);
    expect(convertUsd(10, 'EUR')).toBe(9.2);
    expect(convertUsd(10, 'JPY')).toBe(1510);
    expect(moneyIn(2.49, 'GBP')).toEqual({ amount: 1.97, currency: 'GBP' });
    expect(CURRENCIES.every((c) => FX_PER_USD[c] > 0)).toBe(true);
  });

  it('converts between any two currencies', () => {
    expect(convertMoney({ amount: 5, currency: 'USD' }, 'USD')).toEqual({ amount: 5, currency: 'USD' });
    expect(convertMoney({ amount: 9.2, currency: 'EUR' }, 'USD').amount).toBeCloseTo(10, 6);
  });

  it('prices a quote in the requested currency', () => {
    const input = { distanceKm: 6, weightKg: 2, vehicle: 'bike' as const, insurance: true };
    const usd = computeQuote(input);
    const eur = computeQuote({ ...input, currency: 'EUR' });
    expect(usd.total.currency).toBe('USD');
    expect(eur.total.currency).toBe('EUR');
    expect(eur.lines.every((l) => l.amount.currency === 'EUR')).toBe(true);
    expect(eur.lines.find((l) => l.id === 'insurance')?.amount.amount).toBe(convertUsd(PROTECTION.priceUsd, 'EUR'));
    expect(eur.total.amount).toBeCloseTo(usd.total.amount * FX_PER_USD.EUR, 0);
    expect(Number.isInteger(computeQuote({ ...input, currency: 'JPY' }).total.amount)).toBe(true);
  });

  it('gives count-up props that match the currency', () => {
    expect(amountProps('USD')).toEqual({ prefix: '$', decimals: 2 });
    expect(amountProps('JPY')).toEqual({ prefix: '¥', decimals: 0 });
  });
});

describe('currency preference', () => {
  it('defaults to USD and binds the formatter to the picked currency', async () => {
    expect(usePreferencesStore.getState().currency).toBe('USD');
    const { result } = await renderHook(() => useMoney());
    expect(result.current.format(12.5)).toBe('$12.50');
    await act(async () => usePreferencesStore.getState().setCurrency('GBP'));
    expect(result.current.currency).toBe('GBP');
    expect(result.current.format(12.5)).toBe('£12.50');
    expect(result.current.fromUsd(10)).toEqual({ amount: 7.9, currency: 'GBP' });
  });

  it('formats Money values in their own currency', () => {
    expect(moneyHelpers('USD').format({ amount: 3, currency: 'EUR' })).toBe('€3.00');
  });
});
