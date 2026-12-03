import { convertMoney, convertUsd, currencySymbol, formatMoney, formatNumber, isCurrency, roundTo, type Currency } from '@/services';

describe('money rounding', () => {
  it('roundTo uses the currency digits and rounds half away from zero', () => {
    expect(roundTo(1.005 + 0.0000001, 'USD')).toBe(1.01);
    expect(roundTo(-2.675, 'EUR')).toBe(-2.68);
    expect(roundTo(1234.5, 'JPY')).toBe(1235);
    expect(roundTo(-0.004, 'USD')).toBe(0);
    expect(Object.is(roundTo(-0.004, 'USD'), -0)).toBe(false);
  });

  it('convertMoney rounds to the target currency digits', () => {
    expect(convertMoney({ amount: 14.7, currency: 'USD' }, 'EUR')).toEqual({ amount: 13.52, currency: 'EUR' });
    expect(convertMoney({ amount: 14.7, currency: 'USD' }, 'JPY').amount).toBe(2220);
    expect(convertMoney({ amount: 1, currency: 'USD' }, 'USD')).toEqual({ amount: 1, currency: 'USD' });
    expect(convertUsd(14.7, 'JPY')).toBe(2220);
  });

  it('convertMoney returns an unknown currency unchanged instead of NaN', () => {
    const odd = { amount: 5, currency: 'XYZ' as Currency };
    expect(convertMoney(odd, 'USD')).toBe(odd);
  });
});

describe('formatMoney edge cases', () => {
  it('never prints a signed zero', () => {
    expect(formatMoney({ amount: -0.004, currency: 'USD' })).toBe('$0.00');
    expect(formatMoney({ amount: 0.004, currency: 'USD' }, { sign: true })).toBe('$0.00');
    expect(formatMoney({ amount: -0.4, currency: 'JPY' })).toBe('¥0');
    expect(formatNumber(-0.004, 2)).toBe('0.00');
    expect(formatMoney({ amount: -0.5, currency: 'USD' })).toBe('−$0.50');
    expect(formatMoney({ amount: 4, currency: 'USD' }, { sign: true })).toBe('+$4.00');
  });

  it('does not throw for an unknown or lower-case currency code', () => {
    expect(formatMoney({ amount: 5, currency: 'XYZ' as Currency })).toBe('XYZ 5.00');
    expect(formatMoney({ amount: 5, currency: 'usd' as Currency })).toBe('usd 5.00');
    expect(currencySymbol('XYZ' as Currency)).toBe('XYZ');
    expect(isCurrency('XYZ')).toBe(false);
    expect(isCurrency('USD')).toBe(true);
  });

  it('compact amounts roll over to the next unit', () => {
    const c = (amount: number) => formatMoney({ amount, currency: 'USD' }, { compact: true });
    expect(c(999)).toBe('$999');
    expect(c(999.6)).toBe('$1K');
    expect(c(1250)).toBe('$1.3K');
    expect(c(12_400)).toBe('$12K');
    expect(c(999_950)).toBe('$1M');
    expect(c(999_999_999)).toBe('$1B');
    expect(c(2_500_000)).toBe('$2.5M');
    expect(formatMoney({ amount: -0.001, currency: 'USD' }, { compact: true })).toBe('$0');
  });
});
