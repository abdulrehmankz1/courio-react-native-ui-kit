import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistOptions } from './storage';

export type ProfileFields = { firstName: string; lastName: string; email: string; phone: string; city: string };

type ProfileState = {
  // What the user changed locally (profile setup, edit profile), layered over the account from the API.
  overrides: Partial<ProfileFields>;
  // Index into the illustrated `avatars`, or null for initials.
  avatar: number | null;
  updateProfile: (fields: Partial<ProfileFields>, avatar?: number | null) => void;
  resetProfile: () => void;
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      overrides: {},
      avatar: null,
      updateProfile: (fields, avatar) => set((s) => ({ overrides: { ...s.overrides, ...fields }, avatar: avatar === undefined ? s.avatar : avatar })),
      resetProfile: () => set({ overrides: {}, avatar: null }),
    }),
    persistOptions<ProfileState>('profile', ({ overrides, avatar }) => ({ overrides, avatar })),
  ),
);
