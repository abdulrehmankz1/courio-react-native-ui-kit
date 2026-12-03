import { landingFor, roleForAccount } from '../account-kind';

test('account type drives the app role and first screen', () => {
  expect(roleForAccount('rider')).toBe('rider');
  expect(roleForAccount('business')).toBe('customer');
  expect(landingFor({ kind: 'rider', role: 'rider', signup: true })).toBe('/rider/onboarding');
  expect(landingFor({ kind: 'personal', role: 'rider', signup: false })).toBe('/rider');
  expect(landingFor({ kind: 'business', role: 'customer', signup: true })).toBe('/home');
});
