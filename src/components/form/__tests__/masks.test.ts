import {
  amountError,
  cardNumberError,
  cardNumberMaxLength,
  chainProps,
  cvcError,
  cvcLength,
  detectCardScheme,
  expiryError,
  formatAmountInput,
  formatCardNumber,
  formatExpiry,
  parseAmount,
  passesLuhn,
  postalError,
  postalRule,
  sanitizeAmount,
  sanitizeCoupon,
  sanitizeCvc,
  sanitizeMeasure,
  sanitizePostal,
  sanitizeTracking,
} from '../index';

describe('card number', () => {
  test('detects the scheme and groups 4-4-4-4 or Amex 4-6-5', () => {
    expect(detectCardScheme('4242')).toBe('visa');
    expect(detectCardScheme('2221 00')).toBe('mastercard');
    expect(detectCardScheme('3782')).toBe('amex');
    expect(detectCardScheme('6011')).toBe('unknown');
    expect(formatCardNumber('4242424242424242999')).toBe('4242 4242 4242 4242');
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005');
    expect(formatCardNumber('42a42-4')).toBe('4242 4');
    expect(cardNumberMaxLength('visa')).toBe(19);
    expect(cardNumberMaxLength('amex')).toBe(17);
  });

  test('Luhn and length errors', () => {
    expect(passesLuhn('4242 4242 4242 4242')).toBe(true);
    expect(passesLuhn('4242 4242 4242 4241')).toBe(false);
    expect(passesLuhn('1234')).toBe(false);
    expect(cardNumberError('')).toBe('Enter your card number');
    expect(cardNumberError('4242 4242')).toBe('Card numbers have 16 digits');
    expect(cardNumberError('3782 8224')).toBe('Card numbers have 15 digits');
    expect(cardNumberError('4242 4242 4242 4241')).toMatch(/Check the card number/);
    expect(cardNumberError('3782 822463 10005')).toBeUndefined();
  });
});

describe('expiry', () => {
  test('adds the slash, pads single months and handles backspace over it', () => {
    expect(formatExpiry('1')).toBe('1');
    expect(formatExpiry('3')).toBe('03/');
    expect(formatExpiry('12')).toBe('12/');
    expect(formatExpiry('1228')).toBe('12/28');
    expect(formatExpiry('12/289')).toBe('12/28');
    expect(formatExpiry('12', '12/')).toBe('1');
    expect(formatExpiry('12/', '12/2')).toBe('12');
  });

  test('keeps impossible months so validation can name the problem', () => {
    expect(formatExpiry('13')).toBe('13/');
    expect(formatExpiry('1324')).toBe('13/24');
    expect(expiryError(formatExpiry('1324'), new Date('2026-12-02'))).toBe('Months run from 01 to 12');
  });

  test('validates month range and the past', () => {
    const now = new Date('2026-12-02');
    expect(expiryError('12/26', now)).toBeUndefined();
    expect(expiryError('11/26', now)).toBe('This card has expired');
    expect(expiryError('13/30', now)).toBe('Months run from 01 to 12');
    expect(expiryError('12/', now)).toBe('Enter the expiry as MM/YY');
    expect(expiryError('01/60', now)).toBe('Check the expiry year');
  });
});

describe('cvc', () => {
  test('3 digits, 4 for Amex', () => {
    expect(cvcLength('visa')).toBe(3);
    expect(cvcLength('amex')).toBe(4);
    expect(sanitizeCvc('12a345', 'visa')).toBe('123');
    expect(sanitizeCvc('12a345', 'amex')).toBe('1234');
    expect(cvcError('123', 'visa')).toBeUndefined();
    expect(cvcError('123', 'amex')).toBe('Security code has 4 digits');
    expect(cvcError('', 'visa')).toBe('Enter the security code');
  });
});

describe('postal codes', () => {
  test.each([
    ['US', '11211', '1121'],
    ['US', '11211-1234', '11211-12'],
    ['GB', 'SW1A 1AA', 'SW1A'],
    ['UK', 'EC1A1BB', '12345'],
    ['CA', 'M5V 3L9', 'M5V 3L'],
    ['DE', '10115', '1011'],
    ['FR', '75008', '7500'],
    ['IN', '400001', '012345'],
    ['JP', '150-0001', '1500'],
    ['BR', '01310-100', '01310'],
    ['AU', '2000', '200'],
  ])('%s accepts %s and rejects %s', (country, good, bad) => {
    expect(postalError(good, country)).toBeUndefined();
    expect(postalError(bad, country)).toBeDefined();
  });

  test('UAE has no postal codes and others fall back to a generic rule', () => {
    expect(postalRule('AE')).toBeNull();
    expect(postalError('', 'AE')).toBeUndefined();
    expect(sanitizePostal('123', 'AE')).toBe('');
    expect(postalError('1010', 'AT')).toBeUndefined();
    expect(postalError('!', 'AT')).toBeDefined();
  });

  test('sanitises per country', () => {
    expect(sanitizePostal('sw1a 1aa', 'GB')).toBe('SW1A 1AA');
    expect(sanitizePostal('10a115x', 'DE')).toBe('10115');
    expect(sanitizePostal('123456', 'AU')).toBe('1234');
  });
});

describe('amounts', () => {
  test('one decimal separator, currency precision and no leading zeros', () => {
    expect(sanitizeAmount('12a.345.6')).toBe('12.34');
    expect(sanitizeAmount('12,5')).toBe('12.5');
    expect(sanitizeAmount('1,234.5')).toBe('1234.5');
    expect(sanitizeAmount('1,234')).toBe('1234');
    expect(sanitizeAmount('007')).toBe('7');
    expect(sanitizeAmount('.5')).toBe('0.5');
    expect(sanitizeAmount('12.', { decimals: 2 })).toBe('12.');
    expect(sanitizeAmount('1500.75', { decimals: 0 })).toBe('1500');
    expect(sanitizeAmount('1234567', { maxIntegerDigits: 5 })).toBe('12345');
  });

  test('parses, formats on blur and checks limits', () => {
    expect(parseAmount('12,50')).toBe(12.5);
    expect(formatAmountInput('12.5')).toBe('12.50');
    expect(formatAmountInput('800', 0)).toBe('800');
    expect(formatAmountInput('')).toBe('');
    expect(amountError('')).toBe('Enter an amount');
    expect(amountError('0')).toBe('Enter an amount above zero');
    expect(amountError('20', { max: 10, format: (n) => `$${n}` })).toBe('The most you can enter is $10');
    expect(amountError('3', { min: 5 })).toBe('The minimum is 5');
    expect(amountError('9.99', { max: 10 })).toBeUndefined();
  });

  test('measures keep their own precision', () => {
    expect(sanitizeMeasure('12.345')).toBe('12.3');
    expect(sanitizeMeasure('12345')).toBe('123');
  });
});

describe('codes', () => {
  test('coupons and tracking numbers are uppercase with allowed characters', () => {
    expect(sanitizeCoupon('welcome 10!')).toBe('WELCOME10');
    expect(sanitizeCoupon('a'.repeat(30))).toHaveLength(20);
    expect(sanitizeTracking('cr 48213')).toBe('CR48213');
    expect(sanitizeTracking('cr-48213#')).toBe('CR-48213');
  });
});

describe('chainProps', () => {
  test('next focuses the following field and the last one submits', () => {
    const focus = jest.fn();
    const done = jest.fn();
    const chain = chainProps(['a', 'b'] as const, focus, done);
    expect(chain('a').returnKeyType).toBe('next');
    chain('a').onSubmitEditing();
    expect(focus).toHaveBeenCalledWith('b');
    expect(chain('b').returnKeyType).toBe('done');
    chain('b').onSubmitEditing();
    expect(done).toHaveBeenCalledTimes(1);
  });
});
