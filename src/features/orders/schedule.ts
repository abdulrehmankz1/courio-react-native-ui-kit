import { atLocal, DAY_MS, formatDate, HOUR_MS, localMidnightMs, nowIso } from '@/services';

export type DeliveryDay = { key: string; label: string; startMs: number };
export type DeliveryWindow = { id: string; from: number; to: number; label: string };

export const DELIVERY_WINDOWS: readonly DeliveryWindow[] = [
  { id: 'w08', from: 8, to: 10, label: '8:00 – 10:00 AM' },
  { id: 'w10', from: 10, to: 12, label: '10:00 AM – 12:00 PM' },
  { id: 'w12', from: 12, to: 14, label: '12:00 – 2:00 PM' },
  { id: 'w14', from: 14, to: 17, label: '2:00 – 5:00 PM' },
  { id: 'w17', from: 17, to: 20, label: '5:00 – 8:00 PM' },
];

export function upcomingDays(count = 7, now: string = nowIso()): DeliveryDay[] {
  return Array.from({ length: count }, (_, i) => {
    const startMs = localMidnightMs(localMidnightMs(now) + i * DAY_MS + 12 * HOUR_MS);
    const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : formatDate(new Date(startMs + 12 * HOUR_MS).toISOString(), { weekday: true });
    return { key: `d${i}`, label, startMs };
  });
}

// Wall-clock start, so a DST day still opens the 8:00 window at 8:00 local.
export const windowStartIso = (day: DeliveryDay, w: DeliveryWindow) => atLocal(day.startMs, w.from * 60);

// A window is bookable when it starts at least one hour from now.
export const isWindowOpen = (day: DeliveryDay, w: DeliveryWindow, now: string = nowIso()) => Date.parse(windowStartIso(day, w)) >= Date.parse(now) + HOUR_MS;

// Demo availability: a stable 1–6 open slots per day and window.
export const slotsLeft = (dayIndex: number, windowIndex: number) => ((dayIndex * 7 + windowIndex * 3) % 6) + 1;
