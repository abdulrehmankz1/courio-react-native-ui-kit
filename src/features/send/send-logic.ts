import { z } from 'zod';

import { atLocal, computeQuote, DAY_MS, formatClockMinutes, HOUR_MS, localMidnightMs, localMinutes, nowIso, phoneSchema, type Address, type Currency, type NewOrderInput, type PackageInfo, type PackageSize, type Quote, type VehicleType } from '@/services';
import type { SendDraft } from '@/store';

export const SEND_STEPS = ['Route', 'Parcel', 'Vehicle', 'Time', 'Recipient', 'Extras', 'Review', 'Pay'] as const;

export const VEHICLE_TYPES: readonly VehicleType[] = ['bike', 'car', 'van', 'truck'];

export const vehicleTypeOf = (id: string | null | undefined): VehicleType => VEHICLE_TYPES.find((t) => id?.endsWith(t)) ?? 'bike';

export type SizeSpec = { size: PackageSize; label: string; dims: string; maxKg: number; art: 'small' | 'medium' | 'large'; scale: number };

export const SIZE_SPECS: readonly SizeSpec[] = [
  { size: 'S', label: 'Small', dims: 'Fits in a backpack', maxKg: 5, art: 'small', scale: 0.82 },
  { size: 'M', label: 'Medium', dims: 'Shoebox, up to 40 cm', maxKg: 12, art: 'medium', scale: 0.92 },
  { size: 'L', label: 'Large', dims: 'Moving box, up to 70 cm', maxKg: 30, art: 'large', scale: 1 },
  { size: 'XL', label: 'Extra large', dims: 'Furniture or bulky', maxKg: 120, art: 'large', scale: 1.14 },
];

export const sizeSpec = (size: PackageSize) => SIZE_SPECS.find((s) => s.size === size) ?? SIZE_SPECS[0];

// What "Save current parcel" stores: the draft's parcel, vehicle and drop-off.
export const templateFromDraft = (d: Pick<SendDraft, 'package' | 'vehicleId' | 'drop'>) => ({
  name: d.package.description.trim() || `${sizeSpec(d.package.size).label} parcel${d.drop ? ` to ${d.drop.label}` : ''}`,
  package: { ...d.package, description: d.package.description.trim() },
  vehicle: vehicleTypeOf(d.vehicleId),
  ...(d.drop ? { dropAddressId: d.drop.id } : {}),
});

const toRad = (deg: number) => (deg * Math.PI) / 180;

export function distanceKm(a: Pick<Address, 'lat' | 'lng'>, b: Pick<Address, 'lat' | 'lng'>): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  const straight = 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.max(1, Math.round(straight * 1.3 * 10) / 10);
}

export const isInternational = (d: Pick<SendDraft, 'international' | 'pickup' | 'drop'>) =>
  d.international || (!!d.pickup && !!d.drop && d.pickup.country !== d.drop.country);

export const routeDistance = (d: Pick<SendDraft, 'pickup' | 'drop' | 'stops'>) => {
  if (!d.pickup || !d.drop) return 5;
  const points = [d.pickup, ...d.stops, d.drop];
  return Math.round(points.slice(1).reduce((t, p, i) => t + distanceKm(points[i], p), 0) * 10) / 10;
};

export function draftQuote(d: SendDraft, currency: Currency = 'USD'): Quote {
  return computeQuote({
    distanceKm: routeDistance(d),
    weightKg: d.package.weightKg,
    vehicle: vehicleTypeOf(d.vehicleId),
    insurance: d.extras.insurance,
    coupon: d.extras.coupon,
    international: isInternational(d),
    express: d.extras.express,
    currency,
  });
}

export const VEHICLE_LABEL: Record<VehicleType, string> = { bike: 'Bike', car: 'Car', van: 'Van', truck: 'Truck' };

export function orderInputFromDraft(d: SendDraft, currency: Currency = 'USD'): NewOrderInput | null {
  if (!d.pickup || !d.drop) return null;
  return {
    service: d.service,
    vehicle: vehicleTypeOf(d.vehicleId),
    pickup: d.pickup,
    drop: d.drop,
    recipient: d.recipient.name ? d.recipient : { name: d.drop.contactName, phone: d.drop.phone },
    package: d.package,
    quote: draftQuote(d, currency),
    distanceKm: routeDistance(d),
    paymentMethodId: d.paymentMethodId,
    international: isInternational(d),
    scheduledAt: d.schedule.mode === 'later' ? d.schedule.at : undefined,
  };
}

// A recurring schedule starts from the default place and an empty drop-off, never from the last booking draft.
export function recurringRouteDefaults(addresses: readonly Address[]): { pickup: Address | null; drop: Address | null } {
  return { pickup: addresses.find((a) => a.isDefault) ?? addresses[0] ?? null, drop: null };
}

export function validateRoute(d: Pick<SendDraft, 'pickup' | 'drop'>): string | null {
  if (!d.pickup) return 'Choose where the courier picks up';
  if (!d.drop) return 'Choose where the parcel goes';
  if (d.pickup.id === d.drop.id) return 'Pickup and drop-off must be different places';
  return null;
}

export function validatePackage(p: PackageInfo): { description?: string; weight?: string } {
  const errors: { description?: string; weight?: string } = {};
  if (p.description.trim().length < 3) errors.description = 'Tell the courier what is inside, like “Books” or “Documents”';
  if (p.weightKg > sizeSpec(p.size).maxKg) errors.weight = `${sizeSpec(p.size).label} parcels go up to ${sizeSpec(p.size).maxKg} kg`;
  return errors;
}

export const recipientSchema = z.object({
  name: z.string().trim().min(2, 'Enter the recipient’s full name'),
  phone: phoneSchema,
  note: z.string().max(140, 'Keep the note under 140 characters').optional(),
});

export type RecipientForm = z.infer<typeof recipientSchema>;

// Noon on each of the next `count` local days, starting today.
export function upcomingDayIsos(count: number, from: string = nowIso()): string[] {
  return Array.from({ length: count }, (_, i) => atLocal(localMidnightMs(from) + i * DAY_MS + 12 * HOUR_MS, 12 * 60));
}

export function timeSlots(startMin = 8 * 60, endMin = 21 * 60, step = 30): number[] {
  const out: number[] = [];
  for (let m = startMin; m <= endMin; m += step) out.push(m);
  return out;
}

export const firstSlotAfter = (iso: string, slots: readonly number[]) => {
  const now = localMinutes(iso) + 45;
  return slots.find((s) => s >= now) ?? slots[0];
};

export type RecurringFrequency = 'weekly' | 'biweekly' | 'monthly';

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export type Weekday = (typeof WEEKDAYS)[number];

const joinList = (items: readonly string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

export function describeRecurring({ frequency, days, minutes, startLabel }: { frequency: RecurringFrequency; days: readonly Weekday[]; minutes: number; startLabel: string }) {
  const ordered = WEEKDAYS.filter((d) => days.includes(d));
  const when = frequency === 'monthly' ? `On the first ${ordered[0] ?? 'Mon'} of every month` : `${frequency === 'weekly' ? 'Every' : 'Every other'} ${joinList(ordered)}`;
  return `${when} at ${formatClockMinutes(minutes)}, starting ${startLabel}`;
}

export const deliveriesPerMonth = (frequency: RecurringFrequency, dayCount: number) =>
  frequency === 'monthly' ? 1 : Math.round(dayCount * (frequency === 'weekly' ? 4.33 : 2.17));
