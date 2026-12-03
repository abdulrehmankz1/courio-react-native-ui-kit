import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { isValidBrand, type CustomBrand } from '@/design-system/custom-theme';

import { deepMerge, persistOptions } from './storage';

type CustomThemeState = {
  brand: CustomBrand | null;
  setBrand: (brand: CustomBrand) => void;
  clear: () => void;
};

// The custom theme applied from the theme playground, registered by ThemeProvider as the `custom` preset.
export const useCustomThemeStore = create<CustomThemeState>()(
  persist(
    (set) => ({
      brand: null,
      setBrand: (brand) => set({ brand }),
      clear: () => set({ brand: null }),
    }),
    {
      ...persistOptions<CustomThemeState>('custom-theme', (s) => ({ brand: s.brand })),
      // A hand-edited or outdated saved brand is dropped instead of reaching the root ThemeProvider.
      merge: (persisted, current) => {
        const merged = deepMerge(current, persisted);
        return merged.brand === null || isValidBrand(merged.brand) ? merged : { ...merged, brand: null };
      },
    },
  ),
);
