import { getContacts, resetDemoData, saveContact } from '@/services';

import { addressSchema, describePin, emptyAddressForm, pinToLatLng } from '../address-logic';
import { contactSchema, emptyContactForm, toContactInput } from '../contact-logic';
import { movingEstimate } from '../moving-logic';
import { bucketOf, groupByDay, targetOf } from '../notifications-logic';
import { isServiceType, serviceHref } from '../service-content';

const NOW = '2026-12-02T10:30:00-05:00';
const n = (id: string, at: string) => ({ id, kind: 'order' as const, title: id, body: '', at, read: false });

test('notifications group by local day, newest first', () => {
  expect(bucketOf('2026-12-02T08:00:00-05:00', NOW)).toBe('Today');
  expect(bucketOf('2026-12-01T23:00:00-05:00', NOW)).toBe('Yesterday');
  expect(bucketOf('2026-11-28T12:00:00-05:00', NOW)).toBe('Earlier this week');
  expect(bucketOf('2026-11-10T12:00:00-05:00', NOW)).toBe('Older');
  const groups = groupByDay([n('old', '2026-11-10T12:00:00-05:00'), n('a', '2026-12-02T08:00:00-05:00'), n('b', '2026-12-02T09:00:00-05:00')], NOW);
  expect(groups.map((g) => g.title)).toEqual(['Today', 'Older']);
  expect(groups[0].items.map((x) => x.id)).toEqual(['b', 'a']);
});

test('moving estimate adds helpers, stairs and capped promo', () => {
  const base = movingEstimate({ size: 'one', helpers: 2, elevatorPickup: true, elevatorDrop: true });
  const stairs = movingEstimate({ size: 'one', helpers: 2, elevatorPickup: false, elevatorDrop: true });
  const promo = movingEstimate({ size: 'three', helpers: 4, elevatorPickup: true, elevatorDrop: true, coupon: 'MOVE25' });
  expect(stairs.total.amount).toBeCloseTo(base.total.amount + 15, 2);
  expect(promo.lines.find((l) => l.kind === 'discount')?.amount.amount).toBeGreaterThanOrEqual(-60);
  expect(promo.vehicle).toBe('truck');
});

test('service routing', () => {
  expect(serviceHref('moving')).toBe('/services/moving');
  expect(serviceHref('car')).toEqual({ pathname: '/services/[type]', params: { type: 'car' } });
  expect(isServiceType('truck')).toBe(true);
  expect(isServiceType('boat')).toBe(false);
});

test('address form validation and pin helpers', () => {
  expect(addressSchema.safeParse(emptyAddressForm()).success).toBe(false);
  expect(addressSchema.safeParse({ ...emptyAddressForm(), label: 'Gym', line1: '12 Berry St', city: 'New York', contactName: 'Leila', phone: '+1 347 555 0142' }).success).toBe(true);
  expect(describePin({ x: 170, y: 330 }).cross).toBe('Bedford Ave & Metropolitan Ave');
  expect(pinToLatLng({ lat: 40, lng: -73 }, { x: 195, y: 300 })).toEqual({ lat: 40, lng: -73 });
});

test('notification rows open the right screen', () => {
  const order = { ...n('o', NOW), orderId: 'ord_48213' };
  expect(targetOf(order, ['ord_48213'])).toEqual({ pathname: '/track/[id]', params: { id: 'ord_48213' } });
  expect(targetOf(order)).toEqual({ pathname: '/orders/[id]', params: { id: 'ord_48213' } });
  expect(targetOf({ ...n('r', NOW), kind: 'rider' })).toBe('/rider');
  expect(targetOf({ ...n('p', NOW), kind: 'promo' })).toBe('/promos');
});
describe('contact form', () => {
  const valid = { ...emptyContactForm(), name: ' Sana Malik ', city: 'Lahore', phone: '+12125550134' };

  test('requires a name, a city and a valid phone', () => {
    const r = contactSchema.safeParse(emptyContactForm());
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(expect.arrayContaining(['name', 'city', 'phone']));
    expect(contactSchema.safeParse({ ...valid, phone: '123' }).success).toBe(false);
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });

  test('trims into a service input', () => {
    expect(toContactInput(valid)).toEqual({ name: 'Sana Malik', city: 'Lahore', phone: '+12125550134', favourite: false });
  });
});

describe('saveContact', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('adds a contact with initials and rejects a duplicate number', async () => {
    const input = { name: 'Sana Malik', city: 'Lahore', phone: '+922015550101', favourite: false };
    const pending = saveContact(input);
    await jest.advanceTimersByTimeAsync(500);
    expect(await pending).toMatchObject({ initials: 'SM', city: 'Lahore' });
    const again = saveContact(input).catch((e: Error) => e);
    await jest.advanceTimersByTimeAsync(500);
    expect(await again).toBeInstanceOf(Error);
    const list = getContacts();
    await jest.advanceTimersByTimeAsync(1000);
    expect((await list).some((c) => c.name === 'Sana Malik')).toBe(true);
    resetDemoData();
  });
});
