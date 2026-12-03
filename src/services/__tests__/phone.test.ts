import {
  capPhoneDigits,
  defaultCountry,
  dialCode,
  editPhoneInput,
  findPhoneCountry,
  flagEmoji,
  formatPhone,
  isValidPhone,
  maxNationalDigits,
  optionalPhoneSchema,
  parsePhoneInput,
  phoneCountries,
  phoneExample,
  phoneFromValue,
  phoneSchema,
  searchPhoneCountries,
  type PhoneCountryCode,
} from '@/services';

const typeOut = (country: PhoneCountryCode, digits: string) => {
  let text = '';
  let state = parsePhoneInput('', country);
  for (const d of digits) {
    state = editPhoneInput(text, text + d, state.country);
    text = state.text;
  }
  return state;
};

describe('parsePhoneInput formats per country', () => {
  it.each([
    ['US', '4155552671', '415 555 2671', '+14155552671', '(415) 555-2671'],
    ['GB', '7911123456', '7911 123456', '+447911123456', '07911 123456'],
    ['AE', '501234567', '50 123 4567', '+971501234567', '050 123 4567'],
    ['IN', '9876543210', '98765 43210', '+919876543210', '098765 43210'],
    ['PK', '3012345678', '301 2345678', '+923012345678', '0301 2345678'],
    ['DE', '15123456789', '1512 3456789', '+4915123456789', '01512 3456789'],
    ['JP', '9012345678', '90 1234 5678', '+819012345678', '090-1234-5678'],
    ['BR', '11961234567', '11 96123 4567', '+5511961234567', '(11) 96123-4567'],
  ] as const)('%s', (country, digits, text, e164, national) => {
    const s = parsePhoneInput(digits, country);
    expect(s).toMatchObject({ text, e164, national, country, valid: true, possible: true });
    expect(s.international).toBe(formatPhone(e164));
    expect(isValidPhone(s.e164)).toBe(true);
  });

  it('keeps a typed trunk 0 and drops it from E.164', () => {
    expect(parsePhoneInput('07911 123456', 'GB')).toMatchObject({ text: '07911 123456', e164: '+447911123456', valid: true });
    expect(parsePhoneInput('050 123 4567', 'AE')).toMatchObject({ text: '050 123 4567', e164: '+971501234567', valid: true });
  });

  it('formats partial input and marks it invalid', () => {
    expect(parsePhoneInput('50123', 'AE')).toMatchObject({ text: '50 123', e164: '+97150123', valid: false });
    expect(parsePhoneInput('415', 'US')).toMatchObject({ text: '415', valid: false, possible: false });
    expect(parsePhoneInput('', 'US')).toMatchObject({ text: '', e164: '', valid: false });
  });
});

describe('paste variants', () => {
  it('reads +971 50 123 4567 and switches country', () => {
    expect(parsePhoneInput('+971 50 123 4567', 'US')).toMatchObject({ country: 'AE', text: '50 123 4567', e164: '+971501234567', valid: true });
  });

  it('reads the 00 international prefix', () => {
    const s = parsePhoneInput('0044 7911 123456', 'US');
    expect(s).toMatchObject({ e164: '+447911123456', valid: true, text: '7911 123456' });
    expect(['GB', 'GG']).toContain(s.country);
  });

  it('keeps the selected country when the calling code matches', () => {
    expect(parsePhoneInput('+44 7911 123456', 'GB').country).toBe('GB');
  });

  it('strips parentheses, dashes and spaces', () => {
    expect(parsePhoneInput('(415) 555-2671', 'US')).toMatchObject({ e164: '+14155552671', valid: true });
    expect(parsePhoneInput('+1-415-555-2671', 'AE')).toMatchObject({ country: 'US', e164: '+14155552671', text: '415 555 2671' });
  });

  it('shows an unfinished calling code as typed', () => {
    expect(parsePhoneInput('+97', 'US')).toMatchObject({ text: '+97', country: 'US', valid: false });
  });
});

describe('length cap', () => {
  it('stops extra digits once the number is complete', () => {
    expect(parsePhoneInput('41555526719999', 'US').text).toBe('415 555 2671');
    expect(parsePhoneInput('5012345678', 'AE').e164).toBe('+971501234567');
    expect(typeOut('GB', '791112345678').e164).toBe('+447911123456');
  });

  it('never exceeds the national maximum', () => {
    expect(maxNationalDigits('US')).toBe(10);
    expect(capPhoneDigits('99999999999999999999', 'DE').length).toBeLessThanOrEqual(maxNationalDigits('DE'));
  });
});

describe('editing', () => {
  it('typing digit by digit formats as you type', () => {
    expect(typeOut('US', '4155552671')).toMatchObject({ text: '415 555 2671', valid: true });
    expect(typeOut('AE', '0501234567')).toMatchObject({ text: '050 123 4567', valid: true });
  });

  it('backspace over a separator deletes the digit before it', () => {
    expect(editPhoneInput('50 123', '50123', 'AE').digits).toBe('5123');
    expect(editPhoneInput('415 555 2671', '415 5552671', 'US').digits).toBe('415552671');
  });

  it('plain backspace removes the last digit', () => {
    expect(editPhoneInput('50 123', '50 12', 'AE').text).toBe('50 12');
  });
});

describe('countries', () => {
  it('lists every supported country with flag, name and dial code', () => {
    const uae = findPhoneCountry('AE');
    expect(uae).toEqual({ code: 'AE', name: 'United Arab Emirates', dialCode: '+971', flag: '🇦🇪' });
    expect(phoneCountries().length).toBeGreaterThan(200);
    expect(flagEmoji('gb')).toBe('🇬🇧');
    expect(dialCode('PK')).toBe('+92');
  });

  it('searches by name, ISO code and dial code', () => {
    expect(searchPhoneCountries('emirates').map((c) => c.code)).toEqual(['AE']);
    expect(searchPhoneCountries('jp').map((c) => c.code)).toContain('JP');
    expect(searchPhoneCountries('+971').map((c) => c.code)).toEqual(['AE']);
  });

  it('derives the default country from the locale with a US fallback', () => {
    expect(defaultCountry(['en-GB'])).toBe('GB');
    expect(defaultCountry(['zh-Hant-TW'])).toBe('TW');
    expect(defaultCountry([undefined, 'ar_AE'])).toBe('AE');
    expect(defaultCountry(['en', undefined])).toBe('US');
    expect(defaultCountry(['xx-ZZ'])).toBe('US');
  });

  it('gives an example placeholder', () => {
    expect(phoneExample('AE')).toBe('50 123 4567');
    expect(phoneExample('US')).toBe('201 555 0123');
  });
});

describe('stored values', () => {
  it('restores field state from E.164', () => {
    expect(phoneFromValue('+971501234567', 'US')).toMatchObject({ country: 'AE', text: '50 123 4567' });
    expect(phoneFromValue('', 'GB')).toMatchObject({ country: 'GB', text: '' });
  });

  it('formats stored numbers for display', () => {
    expect(formatPhone('+1 347 555 0142')).toBe('+1 347 555 0142');
    expect(formatPhone('+971501234567')).toBe('+971 50 123 4567');
    expect(formatPhone('+447400123456', 'national')).toBe('07400 123456');
    expect(formatPhone('not a phone')).toBe('not a phone');
  });
});

describe('schemas', () => {
  it('phoneSchema requires a valid number', () => {
    expect(phoneSchema.safeParse('+971501234567').success).toBe(true);
    expect(phoneSchema.safeParse('+97150123').success).toBe(false);
    expect(phoneSchema.safeParse('').error?.issues[0].message).toBe('Enter a phone number');
  });

  it('optionalPhoneSchema allows empty', () => {
    expect(optionalPhoneSchema.safeParse('').success).toBe(true);
    expect(optionalPhoneSchema.safeParse('+1415').success).toBe(false);
  });
});

describe('national trunk prefixes', () => {
  test('a leading 1 in the US and a leading 0 in the UK or Pakistan are trunk prefixes, not part of the number', () => {
    expect(parsePhoneInput('12345678901', 'US').e164).toBe('+12345678901');
    expect(parsePhoneInput('07400123456', 'GB')).toMatchObject({ e164: '+447400123456', valid: true });
    expect(parsePhoneInput('03001234567', 'PK')).toMatchObject({ e164: '+923001234567', valid: true });
  });

  test('area codes starting with 0 or 1 stay invalid', () => {
    expect(parsePhoneInput('1123456789', 'US').valid).toBe(false);
    expect(parsePhoneInput('0234567890', 'US').valid).toBe(false);
  });
});
