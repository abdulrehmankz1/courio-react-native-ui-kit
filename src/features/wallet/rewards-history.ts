import type { Transaction } from '@/services';

export type PointsEntry = { id: string; title: string; points: number; at: string };

const EARNING_KINDS: Transaction['kind'][] = ['payment', 'cashback', 'tip'];

export function pointsHistory(transactions: readonly Transaction[], limit = 6): PointsEntry[] {
  return transactions
    .filter((t) => t.status === 'completed' && EARNING_KINDS.includes(t.kind))
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, limit)
    .map((t) => ({ id: t.id, title: t.title, at: t.at, points: Math.max(1, Math.round(t.amount.amount * (t.kind === 'cashback' ? 2 : 1))) }));
}
