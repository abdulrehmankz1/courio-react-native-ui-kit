import { CornerUpLeft, CornerUpRight, Flag, type LucideIcon } from 'lucide-react-native';

import { clockNow, DAY_MS, formatClockMinutes, formatDate, formatDistance, formatNumber, formatPercent, groupConsecutive, localDateKey, roundTo, type PayoutMethod, type RiderDocument, type Shift } from '@/services';
import type { CompletedTrip, RiderDocumentKind, RiderDocumentStatus } from '@/store';

export type JobStage = 'toPickup' | 'toDrop';

export type TurnStep = { at: number; icon: LucideIcon; instruction: string };

export const AVERAGE_SPEED_KMH = 21;
export const HANDOFF_PIN_LENGTH = 4;

export const PICKUP_PIN = '4821';
export const REQUEST_REARM_MS = 14_000;
export const REQUEST_FIRST_MS = 4_500;

export const LEGS = { toPickup: { from: 0.46, to: 0 }, toDrop: { from: 0, to: 1 } } as const;

export const LEG_DURATION_MS = { toPickup: 14_000, toDrop: 30_000 } as const;

// How far along a leg the rider already is, so reopening navigation resumes instead of restarting.
export function legStartFraction(startedAt: number | undefined, now: number, durationMs: number) {
  if (!startedAt || durationMs <= 0) return 0;
  return Math.min(1, Math.max(0, (now - startedAt) / durationMs));
}

export const secondsUntil = (deadline: number | null, now: number) => (deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : 0);

export type ProofMethod = 'photo' | 'pin' | 'signature';
export const RECIPIENT_PIN = '2580';
export type ProofInput = { photo: boolean; pin: string; strokes: readonly string[] };

export function isProofReady(method: ProofMethod, input: ProofInput) {
  if (method === 'photo') return input.photo;
  if (method === 'pin') return input.pin.length === RECIPIENT_PIN.length;
  return input.strokes.length > 0;
}

const TURNS: Record<JobStage, readonly TurnStep[]> = {
  toPickup: [
    { at: 0.83, icon: CornerUpRight, instruction: 'Turn right onto Canal St' },
    { at: 1, icon: Flag, instruction: 'Arrive at pickup' },
  ],
  toDrop: [
    { at: 0.078, icon: CornerUpLeft, instruction: 'Turn left onto Lafayette St' },
    { at: 0.59, icon: CornerUpRight, instruction: 'Turn right onto Spring St' },
    { at: 0.75, icon: CornerUpLeft, instruction: 'Turn left onto Bowery' },
    { at: 0.91, icon: CornerUpRight, instruction: 'Turn right onto Broome St' },
    { at: 1, icon: Flag, instruction: 'Arrive at drop-off' },
  ],
};

export const etaMinutes = (km: number) => (km / AVERAGE_SPEED_KMH) * 60;

export function nextTurn(stage: JobStage, progress: number, legKm: number) {
  const steps = TURNS[stage];
  const step = steps.find((s) => s.at > progress + 0.004) ?? steps[steps.length - 1];
  return { step, km: Math.max(0, (step.at - progress) * legKm) };
}

export const isPickupPinValid = (pin: string) => pin === PICKUP_PIN;
export const isRecipientPinValid = (pin: string) => pin === RECIPIENT_PIN;

export function cashOutFee(amount: number, method: Pick<PayoutMethod, 'feeRate' | 'feeMin'>) {
  if (method.feeRate === 0) return 0;
  return roundTo(Math.max(method.feeMin, amount * method.feeRate), 'USD');
}

const REGISTRATION_COPY: Record<RiderDocument['status'], string> = {
  approved: 'Verified for this vehicle',
  in_review: 'Uploaded, we review it within 24 hours',
  rejected: 'Photo rejected, upload a new one',
  missing: 'Upload the registration to go online',
  uploading: 'Uploading now',
};

export function registrationSummary(documents: readonly RiderDocument[] | undefined) {
  if (!documents) return null;
  const doc = documents.find((d) => d.kind === 'vehicle_registration');
  const status: RiderDocument['status'] = doc?.status ?? 'missing';
  return { status, message: doc?.status === 'rejected' && doc.note ? doc.note : REGISTRATION_COPY[status] };
}

// Layers the rider's local statuses over the API list; a local status replaces the server note.
export function withDocumentStatus<T extends RiderDocument>(documents: readonly T[], local: Partial<Record<RiderDocumentKind, RiderDocumentStatus>>): T[] {
  return documents.map((d) => {
    const status = local[d.kind];
    return status && status !== d.status ? { ...d, status, note: undefined } : d;
  });
}

const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

export function tripsToday(trips: readonly CompletedTrip[], now: number) {
  const today = trips.filter((t) => sameDay(t.at, now));
  return { count: today.length, earned: roundTo(today.reduce((sum, t) => sum + t.earned, 0), 'USD'), ids: trips.map((t) => t.requestId) };
}

export function summarizeDocuments(documents: readonly RiderDocument[]) {
  const count = (...s: RiderDocument['status'][]) => documents.filter((d) => s.includes(d.status)).length;
  return {
    total: documents.length,
    approved: count('approved'),
    inReview: count('in_review'),
    uploading: count('uploading'),
    actionNeeded: count('missing', 'rejected'),
  };
}

export type ShiftDay = { key: string; weekday: string; dayNumber: string; isToday: boolean; shifts: Shift[] };

export function buildShiftWeek(shifts: readonly Shift[], firstOffset = -1, length = 7): ShiftDay[] {
  return Array.from({ length }, (_, i) => {
    const iso = new Date(clockNow() + (firstOffset + i) * DAY_MS).toISOString();
    const [weekday, rest] = formatDate(iso, { weekday: true }).split(', ');
    const key = formatDate(iso);
    return {
      key,
      weekday,
      dayNumber: rest.split(' ')[0],
      isToday: firstOffset + i === 0,
      shifts: shifts.filter((s) => formatDate(s.date) === key),
    };
  });
}

const minutesOf = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

const clock = (hhmm: string) => formatClockMinutes(minutesOf(hhmm), { dropZeroMinutes: true });

// Where a slot sits against the clock: shift dates are demo days around today, the time of day is the device's.
export function shiftWindow(shift: Pick<Shift, 'date' | 'start' | 'end'>, now: number): 'upcoming' | 'live' | 'over' {
  const offset = Math.round((Date.parse(localDateKey(shift.date)) - Date.parse(localDateKey(now))) / DAY_MS);
  if (offset !== 0) return offset < 0 ? 'over' : 'upcoming';
  const at = new Date(now);
  const minutes = at.getHours() * 60 + at.getMinutes();
  if (minutes >= minutesOf(shift.end)) return 'over';
  return minutes >= minutesOf(shift.start) ? 'live' : 'upcoming';
}

export const formatSlot = (shift: Pick<Shift, 'start' | 'end'>) => `${clock(shift.start)} – ${clock(shift.end)}`;

export function shiftHours(shift: Pick<Shift, 'start' | 'end'>) {
  return (minutesOf(shift.end) - minutesOf(shift.start)) / 60;
}

export const formatShare = (share: number) => (share > 0 && share < 0.01 ? '<1%' : formatPercent(share));

export const starLabel = (stars: number) => `${stars} ${stars === 1 ? 'star' : 'stars'}`;

export const ratingRowLabel = (stars: number, share: number) => `${starLabel(stars)}, ${formatShare(share)}`;

export const groupByDay = <T extends { at: string }>(items: readonly T[]) => groupConsecutive(items, (item) => formatDate(item.at));

export const RIDER_SPOT = { x: 0.26, y: 0.44 } as const;

export function zoneDistanceKm(zone: { x: number; y: number }) {
  return Math.round(Math.hypot((zone.x - RIDER_SPOT.x) * 4.2, (zone.y - RIDER_SPOT.y) * 6.4) * 10) / 10;
}

// Spoken alternative to the demand map: the hottest zone and how far it is.
export function zoneMapSummary(zones: readonly { name: string; multiplier: number; activeRequests: number; x: number; y: number }[]) {
  const hot = hottestZone(zones);
  if (!hot) return 'Demand map. No zones yet.';
  return `Demand map, ${zones.length} zones. Hottest is ${hot.name}, ${formatNumber(hot.multiplier, 2)} times fares, ${formatDistance(zoneDistanceKm(hot))} from you, ${hot.activeRequests} open requests.`;
}

export function hottestZone<T extends { multiplier: number; activeRequests: number }>(zones: readonly T[]) {
  return [...zones].sort((a, b) => b.multiplier - a.multiplier || b.activeRequests - a.activeRequests)[0];
}

export function earningsBreakdown(summary: { total: { amount: number }; trips: number; tips: { amount: number }; incentives: { amount: number }; series: readonly { label: string; value: number }[] }) {
  const fares = Math.max(0, summary.total.amount - summary.tips.amount - summary.incentives.amount);
  const best = summary.series.reduce((a, b) => (b.value > a.value ? b : a), summary.series[0] ?? { label: '', value: 0 });
  return { fares, perTrip: summary.trips ? summary.total.amount / summary.trips : 0, best };
}

export const tripTotal = (t: { fare: { amount: number }; tip: { amount: number }; incentive: { amount: number } }) => t.fare.amount + t.tip.amount + t.incentive.amount;

export const daysUntil = (iso: string) => Math.ceil((Date.parse(iso) - clockNow()) / DAY_MS);

export const CALL_SUGGEST_AFTER_S = 90;

export function handoffCopy(phase: 'idle' | 'arrived' | 'coming' | 'needsTime' | 'completed', extraMinutes: number) {
  if (phase === 'coming') return { title: 'Customer is on the way out', short: 'Coming', tone: 'success' as const };
  if (phase === 'needsTime') return { title: `Customer needs ${extraMinutes} more min`, short: `+${extraMinutes} min`, tone: 'warning' as const };
  if (phase === 'arrived') return { title: 'Customer notified, waiting for a reply', short: 'Notified', tone: 'info' as const };
  return { title: "You've arrived", short: 'Here', tone: 'info' as const };
}
