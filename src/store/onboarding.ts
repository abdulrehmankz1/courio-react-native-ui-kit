import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistOptions } from './storage';

type OnboardingState = {
  hasOnboarded: boolean;
  languageCode: string;
  locationAsked: boolean;
  notificationsAsked: boolean;
  setLanguage: (code: string) => void;
  setLocationAsked: (value: boolean) => void;
  setNotificationsAsked: (value: boolean) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      hasOnboarded: false,
      languageCode: 'en',
      locationAsked: false,
      notificationsAsked: false,
      setLanguage: (languageCode) => set({ languageCode }),
      setLocationAsked: (locationAsked) => set({ locationAsked }),
      setNotificationsAsked: (notificationsAsked) => set({ notificationsAsked }),
      completeOnboarding: () => set({ hasOnboarded: true }),
      resetOnboarding: () => set({ hasOnboarded: false, locationAsked: false, notificationsAsked: false }),
    }),
    persistOptions<OnboardingState>('onboarding', ({ hasOnboarded, languageCode, locationAsked, notificationsAsked }) => ({ hasOnboarded, languageCode, locationAsked, notificationsAsked })),
  ),
);
