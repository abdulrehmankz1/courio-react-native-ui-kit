import AsyncStorage from '@react-native-async-storage/async-storage';
import { act } from '@testing-library/react-native';
import { router } from 'expo-router';
import { AppState, BackHandler, type AppStateStatus } from 'react-native';

import { toast } from '@/design-system';
import { pinVault, PIN_COOLDOWN_MS, resetSession, storeKey, useAuthStore, useOnboardingStore, useProfileStore, useRoleStore, useSendDraftStore } from '@/store';
import { advanceTime, fireEvent, renderRoute, resetAppState, screen } from '@/test-utils/router';

import { guardRedirect, LOCK_GRACE_MS, withQuery } from '../route-guard';

jest.setTimeout(30_000);

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.restoreAllMocks();
  resetAppState();
  jest.useRealTimers();
});

const member = { status: 'signedIn', hasOnboarded: true } as const;

const enterPin = async (pin: string) => {
  for (const digit of pin) await fireEvent.press(screen.getByLabelText(digit));
};

describe('guardRedirect', () => {
  test.each([
    [[], { status: 'signedOut', hasOnboarded: false }, null],
    [['(onboarding)', 'language'], { status: 'signedOut', hasOnboarded: false }, null],
    [['system', 'session-expired'], { status: 'locked', hasOnboarded: true }, null],
    [['(auth)', 'login'], { status: 'signedOut', hasOnboarded: false }, null],
    [['(auth)', 'set-pin'], { status: 'locked', hasOnboarded: true }, '/lock'],
    [['(auth)', 'lock'], { status: 'locked', hasOnboarded: true }, null],
    [['(tabs)', 'wallet'], { status: 'signedOut', hasOnboarded: false }, '/language'],
    [['(tabs)', 'wallet'], { status: 'signedOut', hasOnboarded: true }, '/welcome'],
    [['settings', 'security'], { status: 'locked', hasOnboarded: true }, '/lock'],
    [['brand-new-route'], { status: 'signedOut', hasOnboarded: true }, '/welcome'],
    [['track', '[id]'], { status: 'locked', hasOnboarded: true }, '/lock'],
    [['track', 'guest'], { status: 'locked', hasOnboarded: true }, '/lock'],
    [['track', '[id]'], { status: 'signedOut', hasOnboarded: true }, null],
    [['track', '[id]'], member, null],
    [['(tabs)', 'home'], member, null],
  ] as const)('%j with %j → %s', (segments, state, target) => {
    expect(guardRedirect(segments, state)).toBe(target);
  });
});

describe('deep links', () => {
  test('a first-time user deep linking into the wallet lands on onboarding', async () => {
    const app = await renderRoute('/wallet', { session: 'guest' });
    expect(app.getPathname()).toBe('/language');
  });

  test('a signed-out user deep linking into settings lands on welcome', async () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    const app = await renderRoute('/settings/security', { session: 'guest' });
    expect(app.getPathname()).toBe('/welcome');
  });

  test('a locked session cannot deep link past the PIN, even into the PIN change screen', async () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    useAuthStore.setState({ status: 'locked', userId: 'usr_leila', pinSet: true });
    const app = await renderRoute('/set-pin?change=1', { session: 'guest' });
    expect(app.getPathname()).toBe('/lock');
  });

  test('a cold deep link to guest tracking with a PIN set shows the lock first, then the tracking', async () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    useAuthStore.setState({ status: 'locked', userId: 'usr_leila', pinSet: true });
    await pinVault.write('2580');
    const app = await renderRoute('/track/ord_48213', { session: 'guest' });
    expect(app.getPathname()).toBe('/lock');
    expect(screen.queryByText(/Log in to message or call/)).toBeNull();
    await enterPin('2580');
    await advanceTime(800);
    expect(app.getPathname()).toBe('/track/ord_48213');
  });

  test('guest tracking by code still opens when signed out', async () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    const app = await renderRoute('/track/ord_48213', { session: 'guest' });
    expect(app.getPathname()).toBe('/track/ord_48213');
  });

  test('a signed-in user opens the deep link directly', async () => {
    const app = await renderRoute('/wallet');
    expect(app.getPathname()).toBe('/wallet');
  });
});

describe('background lock', () => {
  const spyAppState = () => {
    const listeners: ((state: AppStateStatus) => void)[] = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      listeners.push(listener);
      return { remove: jest.fn() };
    });
    return (state: AppStateStatus) => act(() => listeners.forEach((fn) => fn(state)));
  };

  test('a short trip away (share sheet, deep link) does not lock', async () => {
    const emit = spyAppState();
    useAuthStore.setState({ pinSet: true });
    const app = await renderRoute('/home');
    await emit('background');
    await advanceTime(LOCK_GRACE_MS - 5000);
    await emit('active');
    await advanceTime(600);
    expect(useAuthStore.getState().status).toBe('signedIn');
    expect(app.getPathname()).toBe('/home');
  });

  test('locks on return after the grace period with a PIN set', async () => {
    const emit = spyAppState();
    useAuthStore.setState({ pinSet: true });
    const app = await renderRoute('/home');
    await advanceTime(10);
    await emit('background');
    await advanceTime(LOCK_GRACE_MS + 1000);
    await emit('active');
    await advanceTime(600);
    expect(useAuthStore.getState().status).toBe('locked');
    expect(app.getPathname()).toBe('/lock');
  });
});

describe('LockScreen', () => {
  test('hardware back is swallowed while locked', async () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    useAuthStore.setState({ status: 'locked', userId: 'usr_leila' });
    const spy = jest.spyOn(BackHandler, 'addEventListener');
    await renderRoute('/lock', { session: 'guest' });
    const handler = spy.mock.calls.find(([type]) => type === 'hardwareBackPress')?.[1];
    expect((handler as (() => boolean) | undefined)?.()).toBe(true);
  });

  const locked = () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    useAuthStore.setState({ status: 'locked', userId: 'usr_leila' });
  };

  test('persists wrong attempts and starts a cooldown that survives a restart', async () => {
    locked();
    await renderRoute('/lock', { session: 'guest' });
    for (let i = 0; i < 3; i++) {
      await enterPin('1111');
      await advanceTime(500);
    }
    expect(screen.getByText(/Too many tries/)).toBeOnTheScreen();
    const saved = JSON.parse((await AsyncStorage.getItem(storeKey('auth'))) ?? 'null') as { state: { pinFailures: number; pinLockedUntil: number } };
    expect(saved.state.pinFailures).toBe(3);
    expect(saved.state.pinLockedUntil).toBeGreaterThan(Date.now());
    await advanceTime(PIN_COOLDOWN_MS + 1000);
    expect(screen.queryByText(/Too many tries/)).not.toBeOnTheScreen();
  });

  test('the fifth wrong PIN ends the session and clears the device', async () => {
    locked();
    useAuthStore.setState({ pinFailures: 4 });
    const app = await renderRoute('/lock', { session: 'guest' });
    await enterPin('1111');
    await advanceTime(500);
    expect(app.getPathname()).toBe('/login');
    expect(useAuthStore.getState()).toMatchObject({ status: 'signedOut', pinSet: false, pinFailures: 0 });
  });

  test('the right PIN unlocks and resets the counter', async () => {
    locked();
    useAuthStore.setState({ pinFailures: 2 });
    const app = await renderRoute('/lock', { session: 'guest' });
    await enterPin('2580');
    await advanceTime(800);
    expect(app.getPathname()).toBe('/home');
    expect(useAuthStore.getState()).toMatchObject({ status: 'signedIn', pinFailures: 0, pinLockedUntil: null });
  });
});

describe('SetPinScreen', () => {
  test('stays on the screen when the PIN cannot be saved', async () => {
    jest.spyOn(pinVault, 'write').mockRejectedValue(new Error('keychain'));
    const error = jest.spyOn(toast, 'error');
    const app = await renderRoute('/set-pin', { session: 'guest' });
    await enterPin('1357');
    await advanceTime(300);
    await enterPin('1357');
    await advanceTime(900);
    expect(app.getPathname()).toBe('/set-pin');
    expect(useAuthStore.getState().pinSet).toBe(false);
    expect(error).toHaveBeenCalledWith('Couldn’t save your PIN', expect.any(String));
  });

  test('moves on only after the PIN is saved', async () => {
    const app = await renderRoute('/set-pin', { session: 'guest' });
    await enterPin('1357');
    await advanceTime(300);
    await enterPin('1357');
    await advanceTime(900);
    expect(useAuthStore.getState().pinSet).toBe(true);
    expect(await pinVault.read()).toBe('1357');
    expect(app.getPathname()).toBe('/biometric');
  });
});

describe('resetSession', () => {
  test('clears the PIN, auth flags, profile, role and send draft', async () => {
    await useAuthStore.getState().savePin('1357');
    useAuthStore.setState({ status: 'signedIn', userId: 'usr_leila', biometricEnabled: true, accountType: 'business', pinFailures: 2 });
    useProfileStore.getState().updateProfile({ firstName: 'Amara' }, 2);
    useRoleStore.getState().setRole('rider');
    useSendDraftStore.getState().setVehicle('van');
    await resetSession();
    expect(useAuthStore.getState()).toMatchObject({ status: 'signedOut', userId: null, pinSet: false, biometricEnabled: false, accountType: 'personal', pinFailures: 0 });
    expect(await pinVault.read()).toBeNull();
    expect(useProfileStore.getState()).toMatchObject({ overrides: {}, avatar: null });
    expect(useRoleStore.getState().role).toBe('customer');
    expect(useSendDraftStore.getState().vehicleId).toBeNull();
  });
});

describe('public routes and resumed deep links', () => {
  test.each([
    [['track', 'guest']],
    [['track', '[id]']],
    [['about']],
    [['legal', 'terms']],
    [['help', 'index']],
    [['whats-new']],
  ] as const)('%j opens while signed out', (segments) => {
    expect(guardRedirect(segments, { status: 'signedOut', hasOnboarded: true })).toBeNull();
  });

  test('private tracking subroutes stay guarded', () => {
    expect(guardRedirect(['track', 'map'], { status: 'signedOut', hasOnboarded: true })).toBe('/welcome');
  });

  test('builds the resumed URL without repeating path params', () => {
    expect(withQuery('/track/ord_1', { id: 'ord_1', tab: 'map' })).toBe('/track/ord_1?tab=map');
    expect(withQuery('/wallet', {})).toBe('/wallet');
  });

  test('a deep link opened while locked shows the PIN and then opens the link', async () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    useAuthStore.setState({ status: 'locked', userId: 'usr_leila', pinSet: false });
    const app = await renderRoute('/wallet', { session: 'guest' });
    expect(app.getPathname()).toBe('/lock');
    await enterPin('2580');
    await advanceTime(800);
    expect(app.getPathname()).toBe('/wallet');
  });
});

describe('sign-in resumes the deep link', () => {
  test('a protected link opened while signed out opens after phone sign-in', async () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    const app = await renderRoute('/wallet', { session: 'guest' });
    expect(app.getPathname()).toBe('/welcome');
    await act(() => router.push('/otp?phone=%2B12015550123'));
    await advanceTime(50);
    fireEvent.changeText(screen.getByTestId('otp-input'), '123456');
    await advanceTime(6000);
    expect(app.getPathname()).toBe('/wallet');
  });
});
