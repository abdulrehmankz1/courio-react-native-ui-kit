import { create } from 'zustand';

import { parseAmount } from '@/components';
import { formatMoney, moneyIn, type Currency } from '@/services';
import { onSessionReset } from '@/store';

export const CUSTOMS_CATEGORIES = ['Gift', 'Documents', 'Commercial sample', 'Personal belongings', 'Sale of goods', 'Returned goods'] as const;

export type CustomsCategory = (typeof CUSTOMS_CATEGORIES)[number];

export type CustomsItem = { id: string; description: string; quantity: number; value: string; origin: string };

export type CustomsDraft = { category: CustomsCategory | null; items: CustomsItem[]; dutiesPaidBy: 'recipient' | 'sender'; certified: boolean };

type CustomsState = CustomsDraft & {
  setCategory: (category: CustomsCategory) => void;
  addItem: () => void;
  updateItem: (id: string, patch: Partial<CustomsItem>) => void;
  removeItem: (id: string) => void;
  setDutiesPaidBy: (who: CustomsDraft['dutiesPaidBy']) => void;
  setCertified: (value: boolean) => void;
  reset: () => void;
};

let seq = 1;
const newItem = (): CustomsItem => ({ id: `item_${seq++}`, description: '', quantity: 1, value: '', origin: 'United States' });

const emptyDraft = (): CustomsDraft => ({ category: 'Gift', items: [newItem()], dutiesPaidBy: 'recipient', certified: false });

export const useCustomsStore = create<CustomsState>()((set) => ({
  ...emptyDraft(),
  setCategory: (category) => set({ category }),
  addItem: () => set((s) => ({ items: [...s.items, newItem()] })),
  updateItem: (id, patch) => set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),
  removeItem: (id) => set((s) => ({ items: s.items.length > 1 ? s.items.filter((i) => i.id !== id) : s.items })),
  setDutiesPaidBy: (dutiesPaidBy) => set({ dutiesPaidBy }),
  setCertified: (certified) => set({ certified }),
  reset: () => set(emptyDraft()),
}));

onSessionReset('customs', () => useCustomsStore.getState().reset());

export const parseValue = (v: string) => parseAmount(v);

// Per-item limit in USD; values are entered in the Settings currency.
export const MAX_ITEM_VALUE_USD = 50000;

export const declaredTotal = (items: readonly CustomsItem[]) => Math.round(items.reduce((t, i) => t + parseValue(i.value) * i.quantity, 0) * 100) / 100;

export const DUTY_FREE_LIMIT = 150;
export const DUTY_RATE = 0.12;

export const estimatedDuty = (total: number) => Math.round(Math.max(0, total - DUTY_FREE_LIMIT) * DUTY_RATE * 100) / 100;

export type CustomsErrors = { category?: string; items: Record<string, { description?: string; value?: string }>; certified?: string };

export function validateCustoms(d: CustomsDraft, currency: Currency = 'USD'): CustomsErrors {
  const items: CustomsErrors['items'] = {};
  const max = moneyIn(MAX_ITEM_VALUE_USD, currency);
  d.items.forEach((i) => {
    const e: { description?: string; value?: string } = {};
    if (i.description.trim().length < 3) e.description = 'Describe the item, like “Cotton scarf”';
    if (parseValue(i.value) <= 0) e.value = 'Enter a value';
    else if (parseValue(i.value) > max.amount) e.value = `Items over ${formatMoney(max, { decimals: false })} need a commercial invoice`;
    if (e.description || e.value) items[i.id] = e;
  });
  return {
    category: d.category ? undefined : 'Choose what kind of shipment this is',
    items,
    certified: d.certified ? undefined : 'Confirm the declaration to continue',
  };
}

// The first problem in reading order, for a toast when the field itself is off screen.
export const firstCustomsError = (e: CustomsErrors) => e.category ?? Object.values(e.items).map((i) => i.description ?? i.value)[0] ?? e.certified;

export const hasCustomsErrors = (e: CustomsErrors) => !!e.category || !!e.certified || Object.keys(e.items).length > 0;
