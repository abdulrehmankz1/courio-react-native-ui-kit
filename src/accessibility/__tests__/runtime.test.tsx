import { AccessibilityInfo, Platform, type HostInstance } from 'react-native';

import {
  announce,
  focusElement,
  getA11y,
  readDeviceAccessibility,
  registerAnnouncerHost,
  signalSound,
  startDeviceAccessibility,
  useA11y,
  useAnnouncer,
  useDeviceAccessibility,
  useFocusOnOpen,
  useHandoffAnnouncements,
  useOrderAnnouncements,
  useVisualAlerts,
  visualAlert,
} from '@/accessibility';
import { feedback, sound } from '@/audio';
import { toast } from '@/design-system';
import { useHandoffStore, usePreferencesStore } from '@/store';
import { act, renderHook, resetAppState } from '@/test-utils';

const announceMock = AccessibilityInfo.announceForAccessibilityWithOptions as jest.Mock;
const lastSpoken = () => announceMock.mock.calls.at(-1)?.[0];

beforeEach(() => {
  announceMock.mockClear();
  jest.useFakeTimers();
});
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

describe('announce', () => {
  it('speaks through AccessibilityInfo with priority and queue', async () => {
    expect(announce('Order picked up')).toBe(true);
    expect(announceMock).toHaveBeenCalledWith('Order picked up', { queue: true, priority: 'default' });
    announce('Payment failed', { priority: 'high' });
    expect(announceMock).toHaveBeenLastCalledWith('Payment failed', { queue: false, priority: 'high' });
    expect(useAnnouncer.getState().current).toMatchObject({ message: 'Payment failed', priority: 'high' });
  });

  it('drops empty and duplicate sentences inside the dedupe window', async () => {
    expect(announce('  ')).toBe(false);
    announce('Your courier is here. Come and collect your parcel.');
    expect(announce('Your courier is here')).toBe(false);
    jest.advanceTimersByTime(3100);
    expect(announce('Your courier is here')).toBe(true);
  });

  it('uses the live region instead of the native call on Android when a host is mounted', async () => {
    const os = jest.replaceProperty(Platform, 'OS', 'android');
    const release = registerAnnouncerHost();
    announce('Rider 600 metres away');
    expect(announceMock).not.toHaveBeenCalled();
    expect(useAnnouncer.getState().current?.message).toBe('Rider 600 metres away');
    release();
    announce('Order delivered');
    expect(announceMock).toHaveBeenCalledWith('Order delivered', expect.anything());
    os.restore();
  });
});

describe('toast speech', () => {
  it('announces title, message and action', async () => {
    toast.show({ title: 'Your courier is here', message: 'Come and collect your parcel.', action: { label: 'Track', onPress: () => undefined } });
    expect(lastSpoken()).toBe('Your courier is here. Come and collect your parcel. Action available: Track');
    toast.error('Card declined');
    expect(announceMock).toHaveBeenLastCalledWith('Card declined', { queue: false, priority: 'high' });
  });
});

describe('device accessibility', () => {
  it('reads a snapshot and follows change events', async () => {
    (AccessibilityInfo.isScreenReaderEnabled as jest.Mock).mockResolvedValueOnce(true);
    (AccessibilityInfo.isBoldTextEnabled as jest.Mock).mockResolvedValueOnce(true);
    expect(await readDeviceAccessibility()).toMatchObject({ screenReader: true, boldText: true, highContrast: false });

    const handlers = new Map<string, (v: boolean) => void>();
    const add = AccessibilityInfo.addEventListener as jest.Mock;
    add.mockImplementation((name: string, fn: (v: boolean) => void) => {
      handlers.set(name, fn);
      return { remove: jest.fn() };
    });
    const stop = startDeviceAccessibility();
    expect(startDeviceAccessibility()).toBe(stop);
    await act(async () => undefined);
    expect(useDeviceAccessibility.getState().known).toBe(true);
    await act(() => handlers.get('screenReaderChanged')?.(true));
    expect(useDeviceAccessibility.getState().screenReader).toBe(true);
    expect(getA11y().screenReader).toBe(true);
    usePreferencesStore.setState({ screenReaderMode: 'off' });
    expect(getA11y().screenReader).toBe(false);
    stop();
    add.mockImplementation(() => ({ remove: jest.fn() }));
  });

  it('useA11y reacts to preference changes', async () => {
    const { result } = await renderHook(() => useA11y());
    expect(result.current.largerTargets).toBe(false);
    await act(() => usePreferencesStore.getState().setAccessibility({ largerTargets: true, tapAlternatives: true }));
    expect(result.current).toMatchObject({ largerTargets: true, tapAlternatives: true, minTouch: 56 });
  });
});

describe('simple mode', () => {
  it('reduces motion while on and restores the previous choice', async () => {
    usePreferencesStore.setState({ motion: 'full' });
    usePreferencesStore.getState().setSimpleMode(true);
    expect(usePreferencesStore.getState()).toMatchObject({ simpleMode: true, motion: 'reduced' });
    usePreferencesStore.getState().setSimpleMode(false);
    expect(usePreferencesStore.getState()).toMatchObject({ simpleMode: false, motion: 'full' });
  });

  it('reset clears every accessibility option and marks the prompt seen', async () => {
    usePreferencesStore.getState().setAccessibility({ boldText: true, highContrast: true });
    usePreferencesStore.getState().resetAccessibility();
    expect(usePreferencesStore.getState()).toMatchObject({ boldText: false, highContrast: false, screenReaderPromptSeen: true });
  });
});

describe('visual alerts', () => {
  it('stay silent until the user turns them on', async () => {
    expect(visualAlert('Hello')).toBeNull();
    usePreferencesStore.setState({ visualAlerts: true });
    expect(visualAlert('Hello')).not.toBeNull();
    expect(useVisualAlerts.getState().current).toMatchObject({ title: 'Hello', mode: 'banner' });
  });

  it('caption every event sound even when sounds are off, and flash only for toasts', async () => {
    usePreferencesStore.setState({ visualAlerts: true, soundsEnabled: false });
    feedback.delivered();
    expect(useVisualAlerts.getState().current).toMatchObject({ title: 'Parcel delivered', tone: 'success', mode: 'banner' });
    toast.success('Paid');
    expect(useVisualAlerts.getState().current).toMatchObject({ title: 'Done', mode: 'flash' });
  });

  it('keeps a looping alert until its sound stops', async () => {
    usePreferencesStore.setState({ visualAlerts: true });
    signalSound('request-alert', { loop: true });
    expect(useVisualAlerts.getState().current).toMatchObject({ sticky: true, source: 'request-alert' });
    sound.stop('request-alert');
    expect(useVisualAlerts.getState().current).toBeNull();
  });
});

describe('focus', () => {
  it('sends a focus event after the delay and can be cancelled', async () => {
    const send = AccessibilityInfo.sendAccessibilityEvent as jest.Mock;
    send.mockClear();
    const node = {} as unknown as HostInstance;
    focusElement(node, 100);
    jest.advanceTimersByTime(100);
    expect(send).toHaveBeenCalledWith(node, 'focus');
    const cancel = focusElement({ current: node }, 100);
    cancel();
    jest.advanceTimersByTime(200);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('focuses a sheet title on open only when a screen reader runs', async () => {
    const send = AccessibilityInfo.sendAccessibilityEvent as jest.Mock;
    send.mockClear();
    const ref: { current: HostInstance | null } = { current: {} as unknown as HostInstance };
    const { rerender } = await renderHook(({ open }: { open: boolean }) => useFocusOnOpen(ref, open, { delay: 10 }), { initialProps: { open: false } });
    await rerender({ open: true });
    jest.advanceTimersByTime(20);
    expect(send).not.toHaveBeenCalled();
    usePreferencesStore.setState({ screenReaderMode: 'on' });
    await rerender({ open: false });
    await rerender({ open: true });
    jest.advanceTimersByTime(20);
    expect(send).toHaveBeenCalledWith(ref.current, 'focus');
  });
});

describe('order and handoff announcements', () => {
  it('speak handoff phases with a screen reader on', async () => {
    usePreferencesStore.setState({ screenReaderMode: 'on' });
    await renderHook(() => useHandoffAnnouncements());
    await act(() => useHandoffStore.getState().courierArrived('o1', 'dropoff'));
    expect(announceMock).toHaveBeenLastCalledWith('Your courier is here', { queue: false, priority: 'high' });
    await act(() => useHandoffStore.getState().complete());
    expect(lastSpoken()).toBe('Parcel handed over');
  });

  it('stay quiet without a screen reader', async () => {
    await renderHook(() => useHandoffAnnouncements());
    await act(() => useHandoffStore.getState().courierArrived('o1', 'dropoff'));
    expect(announceMock).not.toHaveBeenCalled();
  });

  it('speak status changes and distance milestones', async () => {
    usePreferencesStore.setState({ screenReaderMode: 'on' });
    const { rerender } = await renderHook((p: { status: 'assigned' | 'picked_up'; distanceMeters: number }) => useOrderAnnouncements({ ...p, headingDegrees: 0 }), { initialProps: { status: 'assigned', distanceMeters: 900 } });
    expect(announceMock).not.toHaveBeenCalled();
    await rerender({ status: 'picked_up', distanceMeters: 900 });
    expect(lastSpoken()).toBe('Order picked up');
    await rerender({ status: 'picked_up', distanceMeters: 590 });
    expect(lastSpoken()).toBe('Rider 600 metres away, heading north');
    await rerender({ status: 'picked_up', distanceMeters: 560 });
    expect(announceMock).toHaveBeenCalledTimes(2);
  });
});
