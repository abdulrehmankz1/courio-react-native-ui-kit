import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistOptions } from './storage';

type InboxState = {
  readIds: string[];
  dismissedIds: string[];
  markRead: (ids: readonly string[]) => void;
  dismiss: (id: string) => void;
  restore: (id: string) => void;
  reset: () => void;
};

const add = (list: readonly string[], ids: readonly string[]) => Array.from(new Set([...list, ...ids]));

// Read and dismissed notifications, shared by the inbox and every unread badge.
export const useInboxStore = create<InboxState>()(
  persist(
    (set) => ({
      readIds: [],
      dismissedIds: [],
      markRead: (ids) => set((s) => ({ readIds: add(s.readIds, ids) })),
      dismiss: (id) => set((s) => ({ dismissedIds: add(s.dismissedIds, [id]) })),
      restore: (id) => set((s) => ({ dismissedIds: s.dismissedIds.filter((x) => x !== id) })),
      reset: () => set({ readIds: [], dismissedIds: [] }),
    }),
    persistOptions<InboxState>('inbox', ({ readIds, dismissedIds }) => ({ readIds, dismissedIds })),
  ),
);

// Applies the local read and dismissed state to a fetched list.
export function applyInbox<T extends { id: string; read: boolean }>(list: readonly T[], { readIds, dismissedIds }: Pick<InboxState, 'readIds' | 'dismissedIds'>): T[] {
  const read = new Set(readIds);
  const gone = new Set(dismissedIds);
  return list.filter((n) => !gone.has(n.id)).map((n) => (read.has(n.id) && !n.read ? { ...n, read: true } : n));
}
