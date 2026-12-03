import type { Href } from 'expo-router';

import { DAY_MS, groupConsecutive, localDateKey, nowIso, type AppNotification } from '@/services';

export type DayGroup = { key: string; title: string; items: AppNotification[] };

const dayIndex = (iso: string) => Math.round(Date.parse(localDateKey(iso)) / DAY_MS);

export function bucketOf(iso: string, now: string = nowIso()): string {
  const diff = dayIndex(now) - dayIndex(iso);
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return 'Earlier this week';
  return 'Older';
}

export function groupByDay(items: readonly AppNotification[], now: string = nowIso()): DayGroup[] {
  const sorted = [...items].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return groupConsecutive(sorted, (n) => bucketOf(n.at, now)).map((g) => ({ ...g, title: g.key }));
}

// Live orders open the map; everything else opens its detail screen.
export const targetOf = (n: AppNotification, liveOrderIds: readonly string[] = []): Href | null => {
  if (n.kind === 'order' && n.orderId) return liveOrderIds.includes(n.orderId) ? { pathname: '/track/[id]', params: { id: n.orderId } } : { pathname: '/orders/[id]', params: { id: n.orderId } };
  if (n.kind === 'promo') return '/promos';
  if (n.kind === 'wallet') return '/wallet';
  if (n.kind === 'system') return '/settings/security';
  if (n.kind === 'rider') return '/rider';
  return null;
};
