import { demoModeFrom } from '@/services';
import { pinVault, useAuthStore, useOnboardingStore } from '@/store';
import { advanceTime, fireEvent, renderRoute, resetAppState, screen } from '@/test-utils/router';

import { beginSignIn, DEMO_PIN, takePendingSignIn } from '../api';
import { checkPin } from '../pin-store';
import { guardRedirect } from '../route-guard';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.restoreAllMocks();
  resetAppState();
  jest.useRealTimers();
});

jest.setTimeout(30_000);

const enterPin = async (pin: string) => {
  for (const digit of pin) await fireEvent.press(screen.getByLabelText(digit));
};

describe('sign-in hand-off', () => {
  test('no pending sign-in rejects instead of creating a session', async () => {
    await expect(takePendingSignIn()).rejects.toThrow('No sign-in is in progress');
  });

  test('a pending sign-in is used once', async () => {
    beginSignIn(async () => ({ userId: 'usr_test' }));
    await expect(takePendingSignIn()).resolves.toEqual({ userId: 'usr_test' });
    await expect(takePendingSignIn()).rejects.toThrow();
  });

  test('a deep link to /signing-in does not sign the user in', async () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    const app = await renderRoute('/signing-in', { session: 'guest', settle: 4000 });
    expect(useAuthStore.getState().status).toBe('signedOut');
    expect(app.getPathname()).not.toBe('/signing-in');
  });
});

describe('checkPin', () => {
  test('a stored PIN must match', async () => {
    await pinVault.write('1357');
    await expect(checkPin('1357', { pinSet: true })).resolves.toBe('match');
    await expect(checkPin(DEMO_PIN, { pinSet: true })).resolves.toBe('mismatch');
  });

  test('the demo PIN never unlocks a set PIN whose vault item is gone', async () => {
    await pinVault.clear();
    await expect(checkPin(DEMO_PIN, { pinSet: true, demo: true })).resolves.toBe('missing');
  });

  test('the demo PIN works only in demo mode before a PIN is set', async () => {
    await pinVault.clear();
    await expect(checkPin(DEMO_PIN, { pinSet: false, demo: true })).resolves.toBe('match');
    await expect(checkPin(DEMO_PIN, { pinSet: false, demo: false })).resolves.toBe('missing');
  });

  test('a vault read error asks for the password', async () => {
    jest.spyOn(pinVault, 'read').mockRejectedValueOnce(new Error('could not decrypt'));
    await expect(checkPin('1357', { pinSet: true })).resolves.toBe('missing');
  });

  test('the lock screen sends a lost vault to password login', async () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    useAuthStore.setState({ status: 'locked', userId: 'usr_leila', pinSet: true });
    await pinVault.clear();
    const app = await renderRoute('/lock', { session: 'guest' });
    await enterPin(DEMO_PIN);
    await advanceTime(500);
    expect(app.getPathname()).toBe('/login');
    expect(useAuthStore.getState().status).toBe('signedOut');
  });
});

describe('demo mode', () => {
  test('is on in development or with EXPO_PUBLIC_DEMO_MODE, off in other release builds', () => {
    expect(demoModeFrom(true, undefined)).toBe(true);
    expect(demoModeFrom(false, '1')).toBe(true);
    expect(demoModeFrom(false, undefined)).toBe(false);
    expect(demoModeFrom(false, '0')).toBe(false);
  });
});

describe('changing the PIN', () => {
  test('asks for the current PIN first and rejects a wrong one', async () => {
    await useAuthStore.getState().savePin('1357');
    const app = await renderRoute('/set-pin?change=1');
    expect(screen.getByText('Enter your current PIN')).toBeOnTheScreen();
    await enterPin('0000');
    await advanceTime(500);
    expect(useAuthStore.getState().pinFailures).toBe(1);
    expect(screen.getByText('Enter your current PIN')).toBeOnTheScreen();
    await enterPin('1357');
    await advanceTime(300);
    expect(screen.getByText('Create your app PIN')).toBeOnTheScreen();
    expect(app.getPathname()).toBe('/set-pin');
  });
});

describe('turning the PIN off', () => {
  test('needs the current PIN, counts wrong tries, then clears the PIN and the lock', async () => {
    await useAuthStore.getState().savePin('1357');
    useAuthStore.setState({ status: 'signedIn', userId: 'usr_leila', biometricEnabled: true });
    await renderRoute('/set-pin?off=1');
    expect(screen.getByText('Enter your current PIN')).toBeOnTheScreen();
    await enterPin('0000');
    await advanceTime(500);
    expect(useAuthStore.getState()).toMatchObject({ pinFailures: 1, pinSet: true });
    await enterPin('1357');
    await advanceTime(600);
    expect(useAuthStore.getState()).toMatchObject({ pinSet: false, status: 'signedIn', biometricEnabled: false, pinFailures: 0 });
    expect(await pinVault.read()).toBeNull();
    expect(guardRedirect(['(tabs)', 'home'], { status: 'signedIn', hasOnboarded: true })).toBeNull();
  });
});

describe('public routes', () => {
  test('support chat is private while help stays public', () => {
    expect(guardRedirect(['help', 'index'], { status: 'signedOut', hasOnboarded: true })).toBeNull();
    expect(guardRedirect(['help', 'support-chat'], { status: 'signedOut', hasOnboarded: true })).toBe('/welcome');
    expect(guardRedirect(['help', 'support-chat'], { status: 'locked', hasOnboarded: true })).toBe('/lock');
  });
});
