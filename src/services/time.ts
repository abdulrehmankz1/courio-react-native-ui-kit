import type { ISODate } from './types';

export const MINUTE_MS = 60_000;
export const HOUR_MS = 3_600_000;
export const DAY_MS = 86_400_000;

const msOf = (at: ISODate | number) => (typeof at === 'number' ? at : Date.parse(at));

let frozenAt: number | null = null;

// The one app clock: real time by default, a fixed instant when tests or screenshots freeze it.
export const clockNow = () => frozenAt ?? Date.now();
export const nowIso = () => new Date(clockNow()).toISOString();
export const freezeClock = (at: ISODate | number | null) => {
  frozenAt = at === null ? null : msOf(at);
};

// Device timezone offset in minutes east of UTC for that instant, so DST is respected.
export const zoneOffsetMin = (at: ISODate | number) => -new Date(msOf(at)).getTimezoneOffset();

// The device wall clock for an instant, read back with the getUTC* getters.
export const wallClock = (at: ISODate | number) => {
  const ms = msOf(at);
  return new Date(ms + zoneOffsetMin(ms) * MINUTE_MS);
};

export const localDateKey = (at: ISODate | number) => wallClock(at).toISOString().slice(0, 10);

export const localMinutes = (at: ISODate | number) => {
  const d = wallClock(at);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
};

export const atLocal = (day: ISODate | number, minutes: number): ISODate => {
  const [y, m, d] = localDateKey(day).split('-').map(Number);
  return new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60).toISOString();
};

export const localMidnightMs = (at: ISODate | number) => Date.parse(atLocal(at, 0));

export const minutesAfter = (minutes: number, from: number = clockNow()): ISODate => new Date(from + minutes * MINUTE_MS).toISOString();
