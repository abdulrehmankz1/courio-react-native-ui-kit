import { atLocal, formatClockMinutes, localDateKey, localMinutes, NOW } from '@/services';

import { declaredTotal, estimatedDuty, hasCustomsErrors, validateCustoms } from '../customs-store';
import { deliveriesPerMonth, recurringRouteDefaults, describeRecurring, distanceKm, draftQuote, firstSlotAfter, isInternational, recipientSchema, timeSlots, upcomingDayIsos, validatePackage, validateRoute, vehicleTypeOf } from '../send-logic';
import { useSendDraftStore } from '@/store';

const a = { id: 'a', lat: 40.7178, lng: -73.9577, country: 'United States' };
const b = { id: 'b', lat: 40.7243, lng: -74.0018, country: 'United States' };

test('vehicle type from id', () => {
  expect(vehicleTypeOf('veh_van')).toBe('van');
  expect(vehicleTypeOf(null)).toBe('bike');
});

test('distance is road-adjusted and at least 1 km', () => {
  expect(distanceKm(a, a)).toBe(1);
  expect(distanceKm(a, b)).toBeGreaterThan(3);
});

test('route validation', () => {
  expect(validateRoute({ pickup: null, drop: null })).toMatch(/collects|picks up/);
  expect(validateRoute({ pickup: a as never, drop: null })).toMatch(/goes/);
  expect(validateRoute({ pickup: a as never, drop: a as never })).toMatch(/different/);
  expect(validateRoute({ pickup: a as never, drop: b as never })).toBeNull();
});

test('international when countries differ', () => {
  expect(isInternational({ international: false, pickup: a as never, drop: { ...b, country: 'Canada' } as never })).toBe(true);
  expect(isInternational({ international: false, pickup: a as never, drop: b as never })).toBe(false);
});

test('package validation', () => {
  expect(validatePackage({ size: 'S', weightKg: 1, description: '', fragile: false }).description).toBeDefined();
  expect(validatePackage({ size: 'S', weightKg: 9, description: 'Books', fragile: false }).weight).toMatch(/5 kg/);
  expect(validatePackage({ size: 'M', weightKg: 9, description: 'Books', fragile: false })).toEqual({});
});

test('recipient schema', () => {
  expect(recipientSchema.safeParse({ name: 'S', phone: '12' }).success).toBe(false);
  expect(recipientSchema.safeParse({ name: 'Samir Haddad', phone: '+44 20 7946 0117' }).success).toBe(true);
});

test('draft quote reacts to extras and coupon', () => {
  const base = { ...useSendDraftStore.getState(), pickup: a as never, drop: b as never };
  const plain = draftQuote(base).total.amount;
  const insured = draftQuote({ ...base, extras: { ...base.extras, insurance: true } }).total.amount;
  const coupon = draftQuote({ ...base, extras: { ...base.extras, coupon: 'HELLOCOURIO' } }).total.amount;
  expect(insured).toBeCloseTo(plain + 2.49, 2);
  expect(coupon).toBeLessThan(plain);
});

test('schedule helpers use the fixture time zone', () => {
  const days = upcomingDayIsos(3);
  expect(days).toHaveLength(3);
  expect(localDateKey(days[0])).toBe(localDateKey(NOW));
  expect(localMinutes(atLocal(days[1], 14 * 60 + 30))).toBe(870);
  expect(formatClockMinutes(870)).toBe('2:30 PM');
  expect(firstSlotAfter(NOW, timeSlots())).toBe(11 * 60 + 30);
});

test('recurring summary', () => {
  expect(describeRecurring({ frequency: 'weekly', days: ['Thu', 'Tue'], minutes: 540, startLabel: 'Mon, 7 Dec' })).toBe('Every Tue and Thu at 9:00 AM, starting Mon, 7 Dec');
  expect(deliveriesPerMonth('monthly', 3)).toBe(1);
  expect(deliveriesPerMonth('weekly', 2)).toBe(9);
});

test('customs validation and duty', () => {
  const draft = { category: null, items: [{ id: 'i', description: 'Wool sweater', quantity: 2, value: '120', origin: 'US' }], dutiesPaidBy: 'recipient' as const, certified: false };
  const errors = validateCustoms(draft);
  expect(hasCustomsErrors(errors)).toBe(true);
  expect(errors.items).toEqual({});
  expect(hasCustomsErrors(validateCustoms({ ...draft, category: 'Gift', certified: true }))).toBe(false);
  expect(declaredTotal(draft.items)).toBe(240);
  expect(estimatedDuty(240)).toBeCloseTo(10.8, 2);
  expect(estimatedDuty(100)).toBe(0);
});

test('recurring schedule starts from the default place and an empty drop-off', () => {
  const home = { ...a, isDefault: true };
  expect(recurringRouteDefaults([{ ...b, isDefault: false } as never, home as never])).toEqual({ pickup: home, drop: null });
  expect(recurringRouteDefaults([b as never]).pickup).toBe(b);
  expect(recurringRouteDefaults([])).toEqual({ pickup: null, drop: null });
});
