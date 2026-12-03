import AsyncStorage from '@react-native-async-storage/async-storage';
import { renderHook as renderPlainHook } from '@testing-library/react-native';

import { arrivalEffects, useArrivalHandoff } from '@/features/tracking/hooks/use-arrival-handoff';
import { onArrivedNotify, onCustomerComing, onCustomerNeedsTime } from '@/features/rider/handoff-events';
import { useRiderJobStore } from '@/features/rider/store';
import { RiderRequestScreen } from '@/features/rider';
import { soundsSection } from '@/features/showcase/sections/sounds';
import { useChat } from '@/features/chat/use-chat';
import { rideRequest } from '@/services/fixtures/rider';
import { storeKey, useHandoffStore, usePreferencesStore } from '@/store';
import { fireEvent, renderWithProviders, screen } from '@/test-utils';
import { advanceTime, renderRoute, renderScreen, resetAppState } from '@/test-utils/router';

import { sound, STACK_GUARD_MS } from '../sound';
import { soundIds, sounds } from '../sounds';
import { isPlaying, playerFor } from './mock-players';

jest.setTimeout(30_000);

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  useHandoffStore.getState().reset();
});
afterEach(() => {
  resetAppState();
  useRiderJobStore.getState().reset();
  useHandoffStore.getState().reset();
  jest.useRealTimers();
});

const quiet = () => advanceTime(STACK_GUARD_MS + 10);

// Route data arrives after simulated latency; step until the screen shows `text`.
async function until(text: string | RegExp) {
  for (let i = 0; i < 60 && !screen.queryAllByText(text).length; i++) await advanceTime(100);
  expect(screen.queryAllByText(text).length).toBeGreaterThan(0);
}

describe('arrival call sites', () => {
  test('customer side: courier arrived and "I am coming" play their cues', async () => {
    arrivalEffects.onArrived();
    expect(isPlaying('courier-arrived')).toBe(true);
    await quiet();
    arrivalEffects.onComing();
    expect(isPlaying('customer-coming')).toBe(true);
  });

  test('useArrivalHandoff plays the arrival cue once per order', async () => {
    const { rerender } = await renderPlainHook((p: { arrived: boolean }) => useArrivalHandoff({ orderId: 'ord_48213', status: 'in_transit', arrived: p.arrived }), { initialProps: { arrived: true } });
    await rerender({ arrived: true });
    expect(playerFor('courier-arrived')?.play).toHaveBeenCalledTimes(1);
  });

  test('rider side: notify, customer coming and needs time', async () => {
    onArrivedNotify(rideRequest.id, 'pickup');
    expect(isPlaying('message-sent')).toBe(true);
    await quiet();
    onCustomerComing();
    expect(isPlaying('customer-coming')).toBe(true);
    await quiet();
    onCustomerNeedsTime(2);
    expect(isPlaying('notify')).toBe(true);
  });
});

describe('rider incoming request loop', () => {
  beforeEach(() => useRiderJobStore.setState({ offer: rideRequest }));

  const render = async () => {
    await renderScreen(<RiderRequestScreen />, { settle: 800 });
    expect(sound.isLooping('request-alert')).toBe(true);
    expect(playerFor('request-alert')?.loop).toBe(true);
  };

  test('stops on decline', async () => {
    await render();
    await fireEvent.press(screen.getByRole('button', { name: 'Decline' }));
    expect(isPlaying('request-alert')).toBe(false);
    expect(sound.isLooping('request-alert')).toBe(false);
  });

  test('stops on accept, which plays the swipe cue', async () => {
    await render();
    await fireEvent(screen.getByLabelText('Swipe to accept'), 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    expect(isPlaying('request-alert')).toBe(false);
    expect(isPlaying('swipe-complete')).toBe(true);
  });

  test('stops when the countdown expires', async () => {
    await render();
    await advanceTime(rideRequest.expiresInSec * 1000 + 500);
    expect(isPlaying('request-alert')).toBe(false);
  });

  test('stops on unmount', async () => {
    const { unmount } = await renderScreen(<RiderRequestScreen />, { settle: 800 });
    expect(isPlaying('request-alert')).toBe(true);
    await unmount();
    expect(isPlaying('request-alert')).toBe(false);
  });
});

describe('screens', () => {
  test('call screen rings until the courier picks up', async () => {
    await renderRoute('/call/ord_48213', { settle: 0 });
    await until('Calling…');
    expect(isPlaying('call-ring')).toBe(true);
    await advanceTime(2700);
    expect(isPlaying('call-ring')).toBe(false);
    expect(sound.isLooping('call-ring')).toBe(false);
  });

  test('finding a courier pings, then plays the match cue', async () => {
    await renderRoute('/send/finding', { settle: 1000 });
    expect(playerFor('radar-ping')?.play).toHaveBeenCalledTimes(1);
    await advanceTime(4600);
    expect(isPlaying('match')).toBe(true);
    const pings = jest.mocked(playerFor('radar-ping')!.play).mock.calls.length;
    await advanceTime(2400);
    expect(playerFor('radar-ping')?.play).toHaveBeenCalledTimes(pings);
  });

  test('delivered screen plays the delivered fanfare once', async () => {
    await renderRoute('/delivered/ord_48213', { settle: 0 });
    await until(/received/);
    expect(playerFor('delivered')).toBeUndefined();
    await advanceTime(1000);
    expect(playerFor('delivered')?.play).toHaveBeenCalledTimes(1);
    await advanceTime(3000);
    expect(playerFor('delivered')?.play).toHaveBeenCalledTimes(1);
  });

  test('splash plays the launch jingle once per cold start, honouring the setting', async () => {
    await renderRoute('/', { settle: 2000 });
    expect(playerFor('splash-jingle')?.play).toHaveBeenCalledTimes(1);
  });

  test('no launch jingle when switched off', async () => {
    usePreferencesStore.getState().setLaunchSound(false);
    await renderRoute('/', { settle: 2000 });
    expect(playerFor('splash-jingle')).toBeUndefined();
  });
});

describe('chat', () => {
  test('sent and received messages have their own cues', async () => {
    const { result } = await renderPlainHook(() => useChat('courier_ord_48213'));
    await advanceTime(2000);
    result.current.send('On my way down');
    await advanceTime(1200);
    expect(isPlaying('message-sent')).toBe(true);
    await advanceTime(2000);
    expect(isPlaying('message-received')).toBe(true);
  });
});

describe('settings', () => {
  test('sound preferences toggle and persist', async () => {
    await renderRoute('/settings', { settle: 800 });
    await fireEvent.press(screen.getByRole('switch', { name: 'Tap sounds' }));
    await fireEvent.press(screen.getByRole('switch', { name: 'Launch sound' }));
    await fireEvent(screen.getByLabelText('Sound volume'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    await fireEvent.press(screen.getByRole('switch', { name: 'Sounds' }));
    const prefs = usePreferencesStore.getState();
    expect(prefs).toMatchObject({ tapSounds: true, launchSound: false, soundsEnabled: false });
    expect(prefs.volume).toBeCloseTo(0.75);
    await advanceTime(50);
    const saved = JSON.parse((await AsyncStorage.getItem(storeKey('preferences'))) ?? '{}');
    expect(saved.state).toMatchObject({ tapSounds: true, launchSound: false, soundsEnabled: false, volume: 0.75 });
  });

  test('play sample auditions the success cue', async () => {
    await renderRoute('/settings', { settle: 800 });
    await fireEvent.press(screen.getByRole('button', { name: 'Play sample' }));
    expect(isPlaying('success')).toBe(true);
  });
});

describe('showcase', () => {
  test('the Sounds section lists every cue once, auditions it, and loops toggle', async () => {
    await renderWithProviders(
      <>
        {soundsSection.entries.map(({ id, Demo }) => (
          <Demo key={id} />
        ))}
      </>,
    );
    soundIds.forEach((id) => expect(screen.getAllByRole('button', { name: `Play ${sounds[id].label}` })).toHaveLength(1));
    await fireEvent.press(screen.getByRole('button', { name: 'Play Tap' }));
    expect(isPlaying('tap')).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Play Call ring' }));
    expect(sound.isLooping('call-ring')).toBe(true);
    await advanceTime(700);
    await fireEvent.press(screen.getByRole('button', { name: 'Stop Call ring' }));
    expect(isPlaying('call-ring')).toBe(false);
  });
});
