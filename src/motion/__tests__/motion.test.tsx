import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { ReduceMotion } from 'react-native-reanimated';

import { haptic, STAGGER_STEP, timing, useCountUp, useLoop, useReduceMotion, useReduceMotionMode, useTimingValue } from '@/motion';
import { usePreferencesStore } from '@/store';
import { act, renderHook, resetAppState } from '@/test-utils';

beforeEach(() => {
  resetAppState();
  jest.clearAllMocks();
});

describe('reduce motion preference', () => {
  it.each([
    ['reduced', true, ReduceMotion.Always],
    ['full', false, ReduceMotion.Never],
    ['system', false, ReduceMotion.System],
  ] as const)('maps %s to reduce=%s', async (motion, reduce, mode) => {
    usePreferencesStore.setState({ motion });
    const { result } = await renderHook(() => ({ reduce: useReduceMotion(), mode: useReduceMotionMode() }));
    expect(result.current).toEqual({ reduce, mode });
  });
});

describe('animated values', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('counts up to the final value', async () => {
    const { result } = await renderHook(() => useCountUp(1280, { duration: 900 }));
    await act(async () => {
      await jest.advanceTimersByTimeAsync(150);
    });
    expect(result.current.get()).toBeGreaterThan(0);
    expect(result.current.get()).toBeLessThan(1280);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(1050);
    });
    expect(result.current.get()).toBeCloseTo(1280, 5);
  });

  it('jumps straight to the target under reduced motion', async () => {
    usePreferencesStore.setState({ motion: 'reduced' });
    const { result } = await renderHook(() => useCountUp(42, { duration: 5000 }));
    await act(async () => undefined);
    expect(result.current.get()).toBe(42);
  });

  it('settles timing values on their target', async () => {
    const { result, rerender } = await renderHook(({ on }: { on: boolean }) => useTimingValue(on ? 1 : 0, 'slow'), { initialProps: { on: false } });
    await rerender({ on: true });
    await act(async () => {
      await jest.advanceTimersByTimeAsync(600);
    });
    expect(result.current.get()).toBeCloseTo(1, 5);
  });

  it('keeps loops idle when disabled or reduced', async () => {
    usePreferencesStore.setState({ motion: 'reduced' });
    const { result } = await renderHook(() => useLoop({ duration: 400 }));
    await act(async () => {
      await jest.advanceTimersByTimeAsync(300);
    });
    expect(result.current.get()).toBe(0);
  });

  it('exposes timing tokens', () => {
    expect(timing('fast').duration).toBe(160);
    expect(STAGGER_STEP).toBe(55);
  });
});

describe('haptic', () => {
  const original = Platform.OS;
  afterEach(() => {
    Platform.OS = original;
  });

  it('maps kinds to expo-haptics calls', () => {
    Platform.OS = 'ios';
    haptic('selection');
    haptic('success');
    haptic('heavy');
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Success);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Heavy);
  });

  it('is lighter on Android', () => {
    Platform.OS = 'android';
    haptic('heavy');
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Medium);
  });

  it('respects the user preference and is silent on web', () => {
    Platform.OS = 'ios';
    usePreferencesStore.setState({ haptics: false });
    haptic('success');
    usePreferencesStore.setState({ haptics: true });
    Platform.OS = 'web';
    haptic('success');
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
  });
});
