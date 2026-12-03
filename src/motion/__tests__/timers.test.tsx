import { act, renderHook } from '@testing-library/react-native';

import { useNow, useSafeAction, useTimeout } from '@/motion';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('useTimeout', () => {
  it('runs the callback after the delay', async () => {
    const fn = jest.fn();
    const { result } = await renderHook(() => useTimeout());
    await act(async () => {
      result.current(fn, 300);
    });
    jest.advanceTimersByTime(299);
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('cancels pending callbacks on unmount', async () => {
    const fn = jest.fn();
    const { result, unmount } = await renderHook(() => useTimeout());
    await act(async () => {
      result.current(fn, 300);
    });
    await unmount();
    jest.advanceTimersByTime(1000);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe('useSafeAction', () => {
  it('ignores re-entry while an action is pending, then accepts the next one', async () => {
    const fn = jest.fn();
    const { result } = await renderHook(() => useSafeAction());
    let accepted: boolean[] = [];
    await act(async () => {
      accepted = [result.current(fn, 500), result.current(fn, 500)];
    });
    expect(accepted).toEqual([true, false]);
    jest.advanceTimersByTime(500);
    expect(fn).toHaveBeenCalledTimes(1);
    await act(async () => {
      result.current(fn, 500);
    });
    jest.advanceTimersByTime(500);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('drops a pending action when unmounted', async () => {
    const fn = jest.fn();
    const { result, unmount } = await renderHook(() => useSafeAction());
    await act(async () => {
      result.current(fn, 500);
    });
    await unmount();
    jest.advanceTimersByTime(1000);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe('useNow', () => {
  it('ticks only while enabled', async () => {
    const { result, rerender } = await renderHook(({ on }: { on: boolean }) => useNow(1000, on), { initialProps: { on: true } });
    const first = result.current;
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current).toBeGreaterThan(first);
    await rerender({ on: false });
    const frozen = result.current;
    await act(async () => {
      jest.advanceTimersByTime(3000);
    });
    expect(result.current).toBe(frozen);
  });
});
