import { pinTriesLeft, PIN_COOLDOWN_EVERY, PIN_MAX_ATTEMPTS } from '@/store';
import { advanceTime, fireEvent, renderRoute, resetAppState, screen } from '@/test-utils/router';

import { OTP_LIMIT, recordAttempt, secondsLeft } from '../attempt-limit';
import { LOCK_GRACE_MS, shouldLockOnReturn } from '../route-guard';
import { wrongPinMessage } from '../LockScreen';

jest.setTimeout(30_000);

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

describe('pinTriesLeft', () => {
  test('counts down to the cooldown, then to the sign-out', () => {
    expect(PIN_COOLDOWN_EVERY).toBe(3);
    expect(PIN_MAX_ATTEMPTS).toBe(5);
    expect([1, 2, 3, 4, 5].map(pinTriesLeft)).toEqual([2, 1, 2, 1, 0]);
  });
});

describe('recordAttempt', () => {
  test('the last allowed wrong code starts a cooldown', () => {
    let state = { failures: 0, lockedUntil: null as number | null };
    for (let i = 0; i < OTP_LIMIT.max - 1; i++) state = recordAttempt(state, OTP_LIMIT, 0);
    expect(state).toEqual({ failures: OTP_LIMIT.max - 1, lockedUntil: null });
    state = recordAttempt(state, OTP_LIMIT, 1000);
    expect(state).toEqual({ failures: 0, lockedUntil: 1000 + OTP_LIMIT.cooldownMs });
    expect(secondsLeft(state.lockedUntil, 1000)).toBe(OTP_LIMIT.cooldownMs / 1000);
    expect(secondsLeft(state.lockedUntil, 1000 + OTP_LIMIT.cooldownMs)).toBe(0);
  });
});

describe('background grace', () => {
  test('short trips (share sheet, deep link) do not lock', () => {
    expect(shouldLockOnReturn(0, LOCK_GRACE_MS - 1)).toBe(false);
    expect(shouldLockOnReturn(0, LOCK_GRACE_MS)).toBe(true);
  });
});

describe('OtpScreen', () => {
  test('warns on the last tries and pauses after too many wrong codes', async () => {
    await renderRoute('/otp?phone=%2B12015550123', { session: 'guest' });
    const input = screen.getByTestId('otp-input');
    for (let i = 0; i < OTP_LIMIT.max - 1; i++) {
      fireEvent.changeText(input, '000000');
      await advanceTime(800);
    }
    expect(screen.getByText(/1 try left/)).toBeOnTheScreen();
    fireEvent.changeText(input, '000000');
    await advanceTime(800);
    expect(screen.getByText(/Too many wrong codes/)).toBeOnTheScreen();
    await advanceTime(OTP_LIMIT.cooldownMs + 1000);
    expect(screen.queryByText(/Too many wrong codes/)).not.toBeOnTheScreen();
  });
});

describe('wrong PIN copy', () => {
  test('counts to the next pause, then to the sign-out', () => {
    expect(wrongPinMessage(1)).toBe('Wrong PIN. 2 tries left before a short pause.');
    expect(wrongPinMessage(2)).toBe('Wrong PIN. 1 try left before a short pause.');
    expect(wrongPinMessage(4)).toBe('Wrong PIN. One more wrong try signs you out.');
  });
});
