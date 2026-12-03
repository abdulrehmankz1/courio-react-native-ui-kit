import { DEMO_OTP, verifyOtp } from '../api';
import { loginSchema, passwordRules, phoneLoginSchema, profileSetupSchema, resetSchema, signupSchema } from '../schemas';

describe('auth schemas', () => {
  test('login accepts any well-formed credentials', () => {
    expect(loginSchema.safeParse({ email: ' amara.okafor@example.com ', password: 'parcel-2026', remember: true }).success).toBe(true);
    const bad = loginSchema.safeParse({ email: 'amara@', password: 'short', remember: false });
    expect(bad.success).toBe(false);
    expect(bad.error?.issues.map((i) => i.path[0])).toEqual(expect.arrayContaining(['email', 'password']));
  });

  test('signup requires a strong password and accepted terms', () => {
    const base = { name: 'Kenji Watanabe', email: 'kenji@example.org', password: 'Tokyo2026', terms: true };
    expect(signupSchema.safeParse(base).success).toBe(true);
    expect(signupSchema.safeParse({ ...base, password: 'tokyo2026' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...base, terms: false }).success).toBe(false);
  });

  test('reset password must match', () => {
    expect(resetSchema.safeParse({ password: 'Lisboa2026', confirm: 'Lisboa2026' }).success).toBe(true);
    const r = resetSchema.safeParse({ password: 'Lisboa2026', confirm: 'Lisboa2027' });
    expect(r.error?.issues[0]?.path).toEqual(['confirm']);
  });

  test('phone requires a valid international number', () => {
    expect(phoneLoginSchema.parse({ phone: '+447911123456' }).phone).toBe('+447911123456');
    expect(phoneLoginSchema.safeParse({ phone: '+44123' }).success).toBe(false);
  });

  test('password rules flag each requirement', () => {
    const met = (pw: string) => passwordRules.filter((r) => r.test(pw)).map((r) => r.id);
    expect(met('abc')).toEqual([]);
    expect(met('Abcdefg1!')).toEqual(['length', 'case', 'number', 'symbol']);
  });
});

describe('mock auth', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('verifyOtp accepts only the demo code', async () => {
    const ok = verifyOtp('+447400123456', DEMO_OTP);
    jest.advanceTimersByTime(1000);
    await expect(ok).resolves.toMatchObject({ phone: '+447400123456' });
    const bad = verifyOtp('+447400123456', '000000');
    jest.advanceTimersByTime(1000);
    await expect(bad).rejects.toThrow('doesn’t match');
  });
});

describe('name and email limits', () => {
  const base = { name: 'Kenji Watanabe', email: 'kenji@example.org', password: 'Tokyo2026', terms: true };

  test('names need letters, stay under the cap and are trimmed', () => {
    expect(signupSchema.safeParse({ ...base, name: '12345 !!!' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...base, name: 'B'.repeat(61) }).success).toBe(false);
    expect(signupSchema.parse({ ...base, name: "  Siobhán O'Neil-Ruiz  " }).name).toBe("Siobhán O'Neil-Ruiz");
    expect(signupSchema.safeParse({ ...base, name: 'علي حسن' }).success).toBe(true);
    expect(profileSetupSchema.safeParse({ firstName: '@@##123', lastName: 'Okafor', avatar: 0 }).success).toBe(false);
    expect(profileSetupSchema.safeParse({ firstName: 'Amara', lastName: 'B'.repeat(120), avatar: 0 }).success).toBe(false);
  });

  test('emails over 254 characters or with a local part over 64 are rejected', () => {
    expect(signupSchema.safeParse({ ...base, email: `${'a'.repeat(300)}@x.com` }).success).toBe(false);
    expect(signupSchema.safeParse({ ...base, email: `${'a'.repeat(65)}@example.com` }).success).toBe(false);
    expect(signupSchema.safeParse({ ...base, email: `${'a'.repeat(64)}@example.com` }).success).toBe(true);
  });
});
