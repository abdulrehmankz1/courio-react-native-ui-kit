import { changePasswordSchema } from '../schemas';

const base = { current: 'OldPass1', next: 'NewPass22', confirm: 'NewPass22' };

describe('changePasswordSchema', () => {
  test('accepts a strong, matching password', () => {
    expect(changePasswordSchema.safeParse(base).success).toBe(true);
  });
  test('rejects mismatched confirmation', () => {
    const r = changePasswordSchema.safeParse({ ...base, confirm: 'Other1234' });
    expect(r.success).toBe(false);
  });
  test('rejects weak and reused passwords', () => {
    expect(changePasswordSchema.safeParse({ ...base, next: 'short', confirm: 'short' }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ ...base, next: 'OldPass1', confirm: 'OldPass1' }).success).toBe(false);
  });
});
