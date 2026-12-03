import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type InterruptionMode } from 'expo-audio';
import { useEffect, useMemo } from 'react';
import { AppState } from 'react-native';

import { clearVisualAlertFor, signalSound, type VisualAlertMode } from '@/accessibility/visual-alerts';
import { usePreferencesStore } from '@/store/preferences';

import { sounds, type SoundEntry, type SoundId, type SoundTier } from './sounds';

export type PlayOptions = {
  volume?: number;
  loop?: boolean;
  // Interaction-level cue: silent unless the user turned on tap sounds.
  tap?: boolean;
  // Auditioning from Settings or the gallery: skips the tap gate and the anti-stacking guard.
  preview?: boolean;
  // Visual stand-in when the user turned on Visual alerts; false when the caller shows its own visual.
  visual?: VisualAlertMode | false;
};

const RANK: Record<SoundTier, number> = { ui: 0, event: 1, alert: 2 };
export const STACK_GUARD_MS = 320;

const players = new Map<SoundId, AudioPlayer>();
const loops = new Set<SoundId>();
// How many mounted useLoopingSound hooks want each loop; survives backgrounding so loops resume on return.
const loopOwners = new Map<SoundId, number>();
let last: { id: SoundId; tier: SoundTier; at: number } | null = null;
let launched = false;
let listening = false;
let modeReady = false;
let mode: InterruptionMode = 'mixWithOthers';

const noop = () => undefined;

function setMode(next: InterruptionMode) {
  if (next === mode) return;
  mode = next;
  setAudioModeAsync({ interruptionMode: next }).catch(noop);
}

function configure() {
  if (!modeReady) {
    modeReady = true;
    mode = 'mixWithOthers';
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: mode, shouldPlayInBackground: false, allowsRecording: false }).catch(noop);
  }
  if (listening) return;
  listening = true;
  AppState.addEventListener('change', (state) => {
    if (state === 'background') releasePlayers();
    else if (state === 'active') loopOwners.forEach((_, id) => {
      if (!loops.has(id)) sound.play(id, { loop: true });
    });
  });
  usePreferencesStore.subscribe((s, prev) => {
    if (!s.soundsEnabled || s.volume <= 0) sound.stopAll();
    else if (s.volume !== prev.volume) players.forEach((p) => (p.volume = s.volume));
  });
}

function playerFor(id: SoundId) {
  configure();
  let player = players.get(id);
  if (!player) {
    player = createAudioPlayer(sounds[id].source);
    players.set(id, player);
  }
  return player;
}

function allowed(id: SoundId, { tap, preview }: PlayOptions) {
  const prefs = usePreferencesStore.getState();
  if (!prefs.soundsEnabled || prefs.volume <= 0) return false;
  const entry: SoundEntry = sounds[id];
  if ((tap || entry.tap) && !prefs.tapSounds && !preview) return false;
  return true;
}

// Calm by design: a cue within STACK_GUARD_MS of another is dropped unless it ranks higher, and UI cues stay quiet under an alert loop.
function stacked(id: SoundId, tier: SoundTier, now: number) {
  if (tier === 'ui' && loops.size > 0) return true;
  if (!last || last.id === id || now - last.at >= STACK_GUARD_MS) return false;
  return RANK[tier] <= RANK[last.tier];
}

export const sound = {
  play(id: SoundId, options: PlayOptions = {}) {
    if (!options.preview && options.visual !== false) signalSound(id, { loop: options.loop ?? !!(sounds[id] as SoundEntry).loop, mode: options.visual || 'banner' });
    if (!allowed(id, options)) return false;
    const entry: SoundEntry = sounds[id];
    const loop = options.loop ?? !!entry.loop;
    const now = Date.now();
    if (!loop && !options.preview && stacked(id, entry.tier, now)) return false;
    try {
      const player = playerFor(id);
      player.volume = Math.min(1, Math.max(0, usePreferencesStore.getState().volume * (options.volume ?? 1)));
      player.loop = loop;
      player.seekTo(0).catch(noop);
      player.play();
    } catch {
      return false;
    }
    if (loop) {
      loops.add(id);
      if (entry.tier === 'alert') setMode('duckOthers');
    } else last = { id, tier: entry.tier, at: now };
    return true;
  },

  stop(id: SoundId) {
    clearVisualAlertFor(id);
    const player = players.get(id);
    loops.delete(id);
    if (loops.size === 0) setMode('mixWithOthers');
    if (!player) return;
    try {
      player.loop = false;
      player.pause();
      player.seekTo(0).catch(noop);
    } catch {
      noop();
    }
  },

  stopAll() {
    [...players.keys()].forEach((id) => sound.stop(id));
  },

  // Creates the players ahead of time so the first cue starts without a load delay.
  preload(ids: readonly SoundId[]) {
    if (!usePreferencesStore.getState().soundsEnabled) return;
    ids.forEach((id) => {
      try {
        playerFor(id);
      } catch {
        noop();
      }
    });
  },

  // Frees every native player and forgets loop owners (between tests, sign-out); players are re-created lazily.
  releaseAll() {
    releasePlayers();
    loopOwners.clear();
  },

  // Ref-counted loop: several components can share one id, and it stops only when the last one lets go.
  holdLoop(id: SoundId) {
    loopOwners.set(id, (loopOwners.get(id) ?? 0) + 1);
    if (!loops.has(id)) sound.play(id, { loop: true });
  },

  releaseLoop(id: SoundId) {
    const left = (loopOwners.get(id) ?? 0) - 1;
    if (left > 0) {
      loopOwners.set(id, left);
      return;
    }
    loopOwners.delete(id);
    sound.stop(id);
  },

  isLooping: (id: SoundId) => loops.has(id),
  player: (id: SoundId): AudioPlayer | undefined => players.get(id),
  activePlayers: () => players.size,
};

// Background: stop and free every player, but keep loop owners so their loops resume in the foreground.
function releasePlayers() {
  sound.stopAll();
  players.forEach((p) => {
    try {
      p.remove();
    } catch {
      noop();
    }
  });
  players.clear();
  loops.clear();
  last = null;
  modeReady = false;
}

// The brand jingle plays once per cold start, after the native splash, unless the user switched it off.
export function playLaunchSound() {
  if (launched) return false;
  launched = true;
  if (!usePreferencesStore.getState().launchSound) return false;
  return sound.play('splash-jingle');
}

export function resetLaunchSound() {
  launched = false;
}

// Plays and stops one sound from a component; any loop it started stops on unmount.
export function useSound(id: SoundId) {
  const api = useMemo(() => ({ play: (options?: PlayOptions) => sound.play(id, options), stop: () => sound.stop(id) }), [id]);
  useEffect(() => {
    sound.preload([id]);
    return () => {
      if (sound.isLooping(id)) sound.stop(id);
    };
  }, [id]);
  return api;
}

// Loops `id` while `active` is true; pauses in the background, resumes in the foreground, stops on false or unmount.
export function useLoopingSound(id: SoundId, active: boolean) {
  useEffect(() => {
    if (!active) return;
    sound.holdLoop(id);
    return () => sound.releaseLoop(id);
  }, [id, active]);
}

// Repeats a one-shot cue every `everyMs` while `active` (e.g. the finding-courier radar ping).
export function usePeriodicSound(id: SoundId, everyMs: number, active: boolean, firstDelayMs = 0) {
  useEffect(() => {
    if (!active) return;
    let interval: ReturnType<typeof setInterval> | undefined;
    const first = setTimeout(() => {
      sound.play(id);
      interval = setInterval(() => sound.play(id), everyMs);
    }, firstDelayMs);
    return () => {
      clearTimeout(first);
      if (interval) clearInterval(interval);
    };
  }, [id, everyMs, active, firstDelayMs]);
}
