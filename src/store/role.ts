import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistOptions } from './storage';

export type AppRole = 'customer' | 'rider';

type RoleState = {
  role: AppRole;
  riderOnline: boolean;
  setRole: (role: AppRole) => void;
  setRiderOnline: (online: boolean) => void;
  toggleRiderOnline: () => void;
};

export const useRoleStore = create<RoleState>()(
  persist(
    (set) => ({
      role: 'customer',
      riderOnline: false,
      setRole: (role) => set(role === 'customer' ? { role, riderOnline: false } : { role }),
      setRiderOnline: (riderOnline) => set({ riderOnline }),
      toggleRiderOnline: () => set((s) => ({ riderOnline: !s.riderOnline })),
    }),
    persistOptions<RoleState>('role', ({ role, riderOnline }) => ({ role, riderOnline })),
  ),
);
