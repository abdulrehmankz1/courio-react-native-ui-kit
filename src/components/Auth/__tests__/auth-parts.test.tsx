import { act, fireEvent, renderHook, renderWithProviders, resetAppState, screen } from '@/test-utils';

import { applyPinKey, PinPad } from '../PinCode';
import { formatCountdown, ResendTimer, useCountdown } from '../ResendTimer';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

describe('useCountdown', () => {
  test('counts down to zero and restarts', async () => {
    const { result } = await renderHook(() => useCountdown(3));
    expect(result.current.remaining).toBe(3);
    await act(() => jest.advanceTimersByTime(3100));
    expect(result.current.done).toBe(true);
    await act(() => result.current.restart());
    expect(result.current.remaining).toBe(3);
  });
  test('formats minutes and seconds', async () => {
    expect(formatCountdown(65)).toBe('1:05');
    expect(formatCountdown(9)).toBe('0:09');
  });
});

describe('ResendTimer', () => {
  test('shows the resend action when the timer ends', async () => {
    const onResend = jest.fn(() => Promise.resolve());
    await renderWithProviders(<ResendTimer seconds={2} onResend={onResend} />);
    expect(screen.getByText('0:02')).toBeTruthy();
    await act(() => jest.advanceTimersByTime(2300));
    await fireEvent.press(screen.getByLabelText('Resend code'));
    expect(onResend).toHaveBeenCalledTimes(1);
  });
});

describe('PIN entry', () => {
  test('applyPinKey appends, caps and deletes', () => {
    expect(applyPinKey('12', '3', 4)).toBe('123');
    expect(applyPinKey('1234', '5', 4)).toBe('1234');
    expect(applyPinKey('12', 'back', 4)).toBe('1');
    expect(applyPinKey('12', '.', 4)).toBe('12');
  });
  test('PinPad reports completion', async () => {
    const onComplete = jest.fn();
    const onChange = jest.fn();
    await renderWithProviders(<PinPad value="123" onChange={onChange} onComplete={onComplete} length={4} />, { scheme: 'dark', preset: 'forest' });
    await fireEvent.press(screen.getByLabelText('7'));
    expect(onChange).toHaveBeenCalledWith('1237');
    expect(onComplete).toHaveBeenCalledWith('1237');
    expect(screen.getByLabelText('3 of 4 digits entered')).toBeTruthy();
  });
});
