import { create } from 'zustand';

type IslandDemoState = { visible: boolean; toggle: () => void; hide: () => void };

export const useIslandDemo = create<IslandDemoState>((set) => ({
  visible: false,
  toggle: () => set((s) => ({ visible: !s.visible })),
  hide: () => set({ visible: false }),
}));
