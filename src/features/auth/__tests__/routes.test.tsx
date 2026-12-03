import { useAuthStore } from '@/store';

import { beginSignIn } from '../api';
import { renderRoute, resetAppState, screen } from '@/test-utils/router';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

const ROUTES: [string, string][] = [
  ['/welcome', 'Deliveries, without the waiting'],
  ['/login', 'Pick up where you left off'],
  ['/signup', 'Create your account'],
  ['/phone', 'Log in with your phone'],
  ['/otp?phone=%2B447400123456', 'Check your messages'],
  ['/forgot-password', 'Reset your password'],
  ['/reset-password', 'Choose a new password'],
  ['/account-type', 'How will you use Courio?'],
  ['/profile-setup', 'Make it yours'],
  ['/biometric', 'Unlock with'],
  ['/verify-email?email=amara%40example.com', 'Confirm your email'],
  ['/set-pin', 'Create your app PIN'],
  ['/lock', 'Forgot PIN?'],
];

describe.each([
  ['light', 'courio'],
  ['dark', 'mono'],
] as const)('%s / %s', (scheme, preset) => {
  test.each(ROUTES)('renders %s', async (url, text) => {
    await renderRoute(url, { scheme, preset });
    expect(screen.getAllByText(text, { exact: false }).length).toBeGreaterThan(0);
  });
});

test('signing-in completes a pending mock session', async () => {
  beginSignIn(async () => ({ userId: 'usr_leila' }));
  await renderRoute('/signing-in', { settle: 4000 });
  expect(useAuthStore.getState().status).toBe('signedIn');
});
