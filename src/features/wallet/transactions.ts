import { formatDate, formatDayLabel, groupConsecutive, nowIso, type Transaction } from '@/services';

export type TransactionGroup = { key: string; label: string; items: Transaction[] };

export function groupByDay(transactions: readonly Transaction[], now: string = nowIso()): TransactionGroup[] {
  const sorted = [...transactions].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return groupConsecutive(sorted, (tx) => formatDate(tx.at, { year: true })).map((g) => ({ ...g, label: formatDayLabel(g.items[0].at, now) }));
}
