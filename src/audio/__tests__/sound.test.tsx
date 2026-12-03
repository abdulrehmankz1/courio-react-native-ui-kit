/// <reference types="node" />

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { AppState, type AppStateStatus } from 'react-native';

import { usePreferencesStore } from '@/store';
import { renderHook } from '@/test-utils';
import { advanceTime, resetAppState } from '@/test-utils/router';

import { cue, feedback, playLaunchSound, sound, soundIds, sounds, STACK_GUARD_MS, useLoopingSound, usePeriodicSound, useSound } from '..';
import { createdPlayers, isPlaying, playerFor } from './mock-players';

const SOUND_DIR = join(__dirname, '..', '..', '..', 'assets', 'sounds');

// The module subscribes to AppState once, on first use; keep its listener for the background test.
const appStateListeners: ((state: AppStateStatus) => void)[] = [];
beforeAll(() => {
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    appStateListeners.push(listener);
    return { remove: jest.fn() };
  });
});

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
});
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

const later = (ms = STACK_GUARD_MS + 10) => jest.advanceTimersByTime(ms);

describe('registry', () => {
  test('every generated wav has an id and every id has a wav', () => {
    const files = readdirSync(SOUND_DIR).filter((f) => f.endsWith('.wav'));
    expect(files.map((f) => f.replace(/\.wav$/, '')).sort()).toEqual([...soundIds].sort());
    expect(soundIds).toHaveLength(16);
  });

  test('each id requires its own file', () => {
    const source = readFileSync(join(__dirname, '..', 'sounds.ts'), 'utf8');
    soundIds.forEach((id) => expect(source).toContain(`${id.includes('-') ? `'${id}'` : id}: { source: require<number>('@/assets/sounds/${id}.wav')`));
  });

  test('only the two ringtones loop', () => {
    expect(soundIds.filter((id) => 'loop' in sounds[id])).toEqual(['request-alert', 'call-ring']);
  });
});

describe('gating', () => {
  test('plays at the user volume by default', () => {
    expect(sound.play('success')).toBe(true);
    const player = playerFor('success');
    expect(player?.play).toHaveBeenCalledTimes(1);
    expect(player?.volume).toBeCloseTo(0.7);
    expect(player?.loop).toBe(false);
  });

  test('per-call volume scales the user volume', () => {
    usePreferencesStore.getState().setVolume(0.5);
    sound.play('notify', { volume: 0.5 });
    expect(playerFor('notify')?.volume).toBeCloseTo(0.25);
  });

  test('sounds off: nothing plays and no player is created', () => {
    usePreferencesStore.getState().setSoundsEnabled(false);
    expect(sound.play('success')).toBe(false);
    expect(feedback.delivered()).toBe(false);
    sound.preload(['success']);
    expect(createAudioPlayer).not.toHaveBeenCalled();
  });

  test('volume 0 is silent', () => {
    usePreferencesStore.getState().setVolume(0);
    expect(sound.play('success')).toBe(false);
    expect(createAudioPlayer).not.toHaveBeenCalled();
  });

  test('tap sounds are off by default and opt-in', () => {
    expect(feedback.tap()).toBe(false);
    expect(feedback.toggle()).toBe(false);
    expect(sound.play('tap')).toBe(false);
    usePreferencesStore.getState().setTapSounds(true);
    expect(feedback.tap()).toBe(true);
    later();
    expect(feedback.toggle()).toBe(true);
  });

  test('a preview skips the tap gate but not the master switch', () => {
    expect(sound.play('tap', { preview: true })).toBe(true);
    usePreferencesStore.getState().setSoundsEnabled(false);
    expect(sound.play('tap', { preview: true })).toBe(false);
  });

  test('hold-to-confirm uses the toggle sound without the tap gate', () => {
    expect(feedback.confirm()).toBe(true);
    expect(isPlaying('toggle')).toBe(true);
  });

  test('launch sound plays once per cold start and respects the setting', () => {
    expect(playLaunchSound()).toBe(true);
    later();
    expect(playLaunchSound()).toBe(false);
    expect(playerFor('splash-jingle')?.play).toHaveBeenCalledTimes(1);
    resetAppState();
    usePreferencesStore.getState().setLaunchSound(false);
    expect(playLaunchSound()).toBe(false);
  });
});

describe('calm playback', () => {
  test('replaying the same id restarts one reused player', () => {
    sound.play('success');
    sound.play('success');
    const player = playerFor('success');
    expect(createAudioPlayer).toHaveBeenCalledTimes(1);
    expect(player?.seekTo).toHaveBeenCalledTimes(2);
    expect(player?.seekTo).toHaveBeenLastCalledWith(0);
    expect(player?.play).toHaveBeenCalledTimes(2);
  });

  test('a cue right after another of equal or higher rank is dropped, a higher rank wins', () => {
    expect(sound.play('success')).toBe(true);
    expect(sound.play('message-sent')).toBe(false);
    expect(sound.play('notify')).toBe(false);
    later();
    expect(sound.play('message-sent')).toBe(true);
    expect(sound.play('error')).toBe(true);
  });

  test('UI cues stay quiet under an alert loop', () => {
    sound.play('request-alert');
    expect(sound.isLooping('request-alert')).toBe(true);
    expect(sound.play('message-received')).toBe(false);
    sound.stop('request-alert');
    expect(sound.play('message-received')).toBe(true);
  });

  test('turning sounds off mid-loop stops it; volume changes apply live', () => {
    sound.play('call-ring');
    usePreferencesStore.getState().setVolume(0.4);
    expect(playerFor('call-ring')?.volume).toBeCloseTo(0.4);
    usePreferencesStore.getState().setSoundsEnabled(false);
    expect(isPlaying('call-ring')).toBe(false);
    expect(sound.isLooping('call-ring')).toBe(false);
  });
});

describe('audio session', () => {
  test('respects the silent switch, mixes with other apps and never plays in the background', () => {
    sound.play('success');
    expect(setAudioModeAsync).toHaveBeenCalledWith({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false, allowsRecording: false });
  });

  test('ducks other audio only while an alert loop plays', () => {
    sound.play('request-alert');
    expect(setAudioModeAsync).toHaveBeenLastCalledWith({ interruptionMode: 'duckOthers' });
    sound.stop('request-alert');
    expect(setAudioModeAsync).toHaveBeenLastCalledWith({ interruptionMode: 'mixWithOthers' });
  });
});

describe('player lifecycle', () => {
  test('players are created lazily, once per id, and all released', () => {
    soundIds.forEach((id) => sound.play(id, { preview: true }));
    soundIds.forEach((id) => sound.play(id, { preview: true }));
    expect(createAudioPlayer).toHaveBeenCalledTimes(soundIds.length);
    expect(sound.activePlayers()).toBe(soundIds.length);
    const players = createdPlayers();
    sound.releaseAll();
    players.forEach((p) => expect(p.remove).toHaveBeenCalledTimes(1));
    expect(sound.activePlayers()).toBe(0);
  });

  test('going to the background stops loops and frees players', () => {
    sound.play('call-ring');
    const ring = playerFor('call-ring');
    appStateListeners.forEach((fn) => fn('inactive'));
    expect(ring?.playing).toBe(true);
    appStateListeners.forEach((fn) => fn('background'));
    expect(ring?.playing).toBe(false);
    expect(ring?.remove).toHaveBeenCalledTimes(1);
    expect(sound.activePlayers()).toBe(0);
  });

  test('preload creates players without playing them', () => {
    sound.preload(['match', 'delivered']);
    expect(createAudioPlayer).toHaveBeenCalledTimes(2);
    createdPlayers().forEach((p) => expect(p.play).not.toHaveBeenCalled());
  });
});

describe('hooks', () => {
  test('useLoopingSound loops while active and stops when inactive or unmounted', async () => {
    const { rerender, unmount } = await renderHook(({ active }: { active: boolean }) => useLoopingSound('request-alert', active), { initialProps: { active: true } });
    const player = playerFor('request-alert');
    expect(player?.loop).toBe(true);
    expect(player?.playing).toBe(true);
    await rerender({ active: false });
    expect(player?.playing).toBe(false);
    expect(player?.loop).toBe(false);
    await rerender({ active: true });
    expect(player?.playing).toBe(true);
    await unmount();
    expect(player?.playing).toBe(false);
    expect(sound.isLooping('request-alert')).toBe(false);
  });

  test('useLoopingSound resumes an active loop when the app returns to the foreground', async () => {
    const { unmount } = await renderHook(() => useLoopingSound('call-ring', true));
    expect(isPlaying('call-ring')).toBe(true);
    appStateListeners.forEach((fn) => fn('background'));
    expect(sound.activePlayers()).toBe(0);
    appStateListeners.forEach((fn) => fn('active'));
    expect(isPlaying('call-ring')).toBe(true);
    await unmount();
    appStateListeners.forEach((fn) => fn('background'));
    appStateListeners.forEach((fn) => fn('active'));
    expect(isPlaying('call-ring')).toBe(false);
  });

  test('useLoopingSound keeps a shared loop until the last owner lets go', async () => {
    const first = await renderHook(() => useLoopingSound('request-alert', true));
    const second = await renderHook(() => useLoopingSound('request-alert', true));
    await first.unmount();
    expect(isPlaying('request-alert')).toBe(true);
    await second.unmount();
    expect(isPlaying('request-alert')).toBe(false);
  });

  test('useSound preloads and stops its own loop on unmount', async () => {
    const { result, unmount } = await renderHook(() => useSound('call-ring'));
    expect(createAudioPlayer).toHaveBeenCalledTimes(1);
    result.current.play({ loop: true });
    expect(isPlaying('call-ring')).toBe(true);
    await unmount();
    expect(isPlaying('call-ring')).toBe(false);
  });

  test('usePeriodicSound repeats while active and stops cleanly', async () => {
    const { rerender } = await renderHook(({ active }: { active: boolean }) => usePeriodicSound('radar-ping', 2400, active, 900), { initialProps: { active: true } });
    expect(createAudioPlayer).not.toHaveBeenCalled();
    await advanceTime(900);
    expect(playerFor('radar-ping')?.play).toHaveBeenCalledTimes(1);
    await advanceTime(2400 * 2);
    expect(playerFor('radar-ping')?.play).toHaveBeenCalledTimes(3);
    await rerender({ active: false });
    await advanceTime(2400 * 3);
    expect(playerFor('radar-ping')?.play).toHaveBeenCalledTimes(3);
  });
});

describe('feedback', () => {
  test('pairs the matching haptic with the sound', () => {
    feedback.success();
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Success);
    expect(isPlaying('success')).toBe(true);
    later();
    feedback.error();
    expect(Haptics.notificationAsync).toHaveBeenLastCalledWith(Haptics.NotificationFeedbackType.Error);
    expect(isPlaying('error')).toBe(true);
  });

  test('sound and haptics are independent preferences', () => {
    usePreferencesStore.getState().setHaptics(false);
    feedback.delivered();
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
    expect(isPlaying('delivered')).toBe(true);
    usePreferencesStore.getState().setHaptics(true);
    usePreferencesStore.getState().setSoundsEnabled(false);
    later();
    feedback.courierArrived();
    expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
    expect(playerFor('courier-arrived')).toBeUndefined();
  });

  test('cue without a haptic only plays the sound', () => {
    cue('message-sent', null);
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
    expect(isPlaying('message-sent')).toBe(true);
  });
});
