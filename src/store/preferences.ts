import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Currency } from '@/services/types';

import { persistOptions } from './storage';

export type ThemePreference = 'system' | 'light' | 'dark';
export type MotionPreference = 'system' | 'reduced' | 'full';
export type TextSizePreference = 'default' | 'large' | 'xlarge';
export type ScreenReaderPreference = 'auto' | 'on' | 'off';

export type AccessibilityPreferences = {
  screenReaderMode: ScreenReaderPreference;
  boldText: boolean;
  highContrast: boolean;
  largerTargets: boolean;
  tapAlternatives: boolean;
  visualAlerts: boolean;
  simpleMode: boolean;
  statusIcons: boolean;
  // Set once the first-run "turn on screen reader mode?" banner was answered.
  screenReaderPromptSeen: boolean;
};

export const defaultAccessibility: AccessibilityPreferences = {
  screenReaderMode: 'auto',
  boldText: false,
  highContrast: false,
  largerTargets: false,
  tapAlternatives: false,
  visualAlerts: false,
  simpleMode: false,
  statusIcons: false,
  screenReaderPromptSeen: false,
};

type PreferencesState = AccessibilityPreferences & {
  motionBeforeSimple: MotionPreference | null;
  theme: ThemePreference;
  preset: string;
  motion: MotionPreference;
  textSize: TextSizePreference;
  haptics: boolean;
  appIcon: string;
  soundsEnabled: boolean;
  volume: number;
  tapSounds: boolean;
  launchSound: boolean;
  currency: Currency;
  setTheme: (theme: ThemePreference) => void;
  setPreset: (preset: string) => void;
  setMotion: (motion: MotionPreference) => void;
  setTextSize: (textSize: TextSizePreference) => void;
  setHaptics: (enabled: boolean) => void;
  setAppIcon: (icon: string) => void;
  setSoundsEnabled: (enabled: boolean) => void;
  setVolume: (volume: number) => void;
  setTapSounds: (enabled: boolean) => void;
  setLaunchSound: (enabled: boolean) => void;
  setCurrency: (currency: Currency) => void;
  setAccessibility: (patch: Partial<AccessibilityPreferences>) => void;
  // Simple mode also reduces motion (so every loop and spring calms down) and restores the old choice when off.
  setSimpleMode: (on: boolean) => void;
  resetAccessibility: () => void;
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'system',
      preset: 'courio',
      motion: 'system',
      textSize: 'default',
      haptics: true,
      appIcon: 'classic',
      soundsEnabled: true,
      volume: 0.7,
      tapSounds: false,
      launchSound: true,
      currency: 'USD',
      ...defaultAccessibility,
      motionBeforeSimple: null,
      setTheme: (theme) => set({ theme }),
      setPreset: (preset) => set({ preset }),
      setMotion: (motion) => set({ motion }),
      setTextSize: (textSize) => set({ textSize }),
      setHaptics: (haptics) => set({ haptics }),
      setAppIcon: (appIcon) => set({ appIcon }),
      setSoundsEnabled: (soundsEnabled) => set({ soundsEnabled }),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
      setTapSounds: (tapSounds) => set({ tapSounds }),
      setLaunchSound: (launchSound) => set({ launchSound }),
      setCurrency: (currency) => set({ currency }),
      setAccessibility: (patch) => set(patch),
      setSimpleMode: (on) =>
        set((s) => {
          if (on === s.simpleMode) return s;
          if (on) return { simpleMode: true, motionBeforeSimple: s.motion, motion: 'reduced' };
          return { simpleMode: false, motion: s.motion === 'reduced' ? (s.motionBeforeSimple ?? 'system') : s.motion, motionBeforeSimple: null };
        }),
      resetAccessibility: () => set((s) => ({ ...defaultAccessibility, screenReaderPromptSeen: true, motion: s.simpleMode && s.motion === 'reduced' ? (s.motionBeforeSimple ?? 'system') : s.motion, motionBeforeSimple: null })),
    }),
    persistOptions<PreferencesState>('preferences', (s) => ({
        theme: s.theme,
        preset: s.preset,
        motion: s.motion,
        textSize: s.textSize,
        haptics: s.haptics,
        appIcon: s.appIcon,
        soundsEnabled: s.soundsEnabled,
        volume: s.volume,
        tapSounds: s.tapSounds,
        launchSound: s.launchSound,
        currency: s.currency,
        ...pickAccessibility(s),
        motionBeforeSimple: s.motionBeforeSimple,
    })),
  ),
);

export function pickAccessibility(s: AccessibilityPreferences): AccessibilityPreferences {
  return {
    screenReaderMode: s.screenReaderMode,
    boldText: s.boldText,
    highContrast: s.highContrast,
    largerTargets: s.largerTargets,
    tapAlternatives: s.tapAlternatives,
    visualAlerts: s.visualAlerts,
    simpleMode: s.simpleMode,
    statusIcons: s.statusIcons,
    screenReaderPromptSeen: s.screenReaderPromptSeen,
  };
}

const subscribeHydration = (onChange: () => void) => {
  const offStart = usePreferencesStore.persist.onHydrate(onChange);
  const offFinish = usePreferencesStore.persist.onFinishHydration(onChange);
  return () => {
    offStart();
    offFinish();
  };
};

const getHydrated = () => usePreferencesStore.persist.hasHydrated();

export function usePreferencesHydrated() {
  return useSyncExternalStore(subscribeHydration, getHydrated, getHydrated);
}
