import { profileSchema } from '../schemas';

const valid = { firstName: 'Leila', lastName: 'Haddad', email: 'leila@example.com', phone: '+13475550142', city: 'New York' };

describe('profileSchema', () => {
  test('accepts valid values', () => {
    expect(profileSchema.safeParse(valid).success).toBe(true);
  });
  test('rejects bad email and phone', () => {
    expect(profileSchema.safeParse({ ...valid, email: 'nope' }).success).toBe(false);
    expect(profileSchema.safeParse({ ...valid, phone: 'abc' }).success).toBe(false);
  });
  test('requires names', () => {
    expect(profileSchema.safeParse({ ...valid, firstName: ' ' }).success).toBe(false);
  });
});
