import type { Address, Money, Order, OrderStatus, PriceLine, TrackingEvent } from '../types';
import { roundTo } from '../format';
import { addresses } from './addresses';
import { daysFromNow, hoursFromNow, minutesFromNow } from './base';

const adr = (id: string): Address => {
  const found = addresses.find((a) => a.id === id);
  if (!found) throw new Error(`Missing fixture address ${id}`);
  return found;
};

const flow: { status: OrderStatus; title: string; description: string }[] = [
  { status: 'scheduled', title: 'Order placed', description: 'We received your booking and payment.' },
  { status: 'assigned', title: 'Courier assigned', description: 'A verified courier accepted your parcel.' },
  { status: 'picked_up', title: 'Picked up', description: 'Parcel collected and sealed with a Courio tag.' },
  { status: 'in_transit', title: 'In transit', description: 'On the way via the fastest route.' },
  { status: 'out_for_delivery', title: 'Out for delivery', description: 'Courier is near the drop-off point.' },
  { status: 'delivered', title: 'Delivered', description: 'Handed over and confirmed with OTP.' },
];

export const timeline = (orderId: string, reached: number, startMin: number, step: number, locations: string[]): TrackingEvent[] =>
  flow.map((f, i) => ({
    id: `${orderId}_ev${i}`,
    status: f.status,
    title: f.title,
    description: f.description,
    at: minutesFromNow(startMin + i * step),
    location: locations[Math.min(i, locations.length - 1)],
    done: i <= reached,
  }));

const lines = (base: number, distance: number, service: number, discount = 0, currency: Money['currency'] = 'USD'): PriceLine[] => {
  const m = (amount: number): Money => ({ amount, currency });
  const out: PriceLine[] = [
    { id: 'base', label: 'Base fare', amount: m(base), kind: 'base' },
    { id: 'distance', label: 'Distance', amount: m(distance), kind: 'fee' },
    { id: 'service', label: 'Service fee', amount: m(service), kind: 'fee' },
  ];
  if (discount) out.push({ id: 'discount', label: 'Promo discount', amount: m(-discount), kind: 'discount' });
  return out;
};

const sum = (l: PriceLine[]): number => roundTo(l.reduce((t, x) => t + x.amount.amount, 0), l[0].amount.currency);

const make = (o: Omit<Order, 'total'>): Order => ({ ...o, total: { amount: sum(o.priceLines), currency: o.priceLines[0].amount.currency } });

export const ACTIVE_ORDER_ID = 'ord_48213';

export const orders: Order[] = [
  make({
    id: ACTIVE_ORDER_ID, code: 'CR-48213', status: 'in_transit', service: 'courier', vehicle: 'bike',
    pickup: adr('adr_work'), drop: adr('adr_home'),
    recipient: { name: 'Leila Haddad', phone: '+13475550142', note: 'Buzz 5C, leave with the doorman if no answer' },
    package: { size: 'S', weightKg: 1.2, description: 'Laptop charger and signed contracts', fragile: false },
    priceLines: lines(6.4, 9.85, 1.95, 2.5), createdAt: minutesFromNow(-34), eta: minutesFromNow(14),
    courierId: 'cur_marco', progress: 0.62, distanceKm: 6.1,
    timeline: timeline(ACTIVE_ORDER_ID, 3, -34, 9, ['SoHo', 'SoHo', 'Greene St', 'Williamsburg Bridge', 'Williamsburg', 'Williamsburg']),
    paymentMethodId: 'pm_wallet',
  }),
  make({
    id: 'ord_48190', code: 'CR-48190', status: 'finding', service: 'send', vehicle: 'car',
    pickup: adr('adr_home'), drop: adr('adr_locker'),
    recipient: { name: 'Courio Lockers', phone: '+12125550100' },
    package: { size: 'M', weightKg: 4.6, description: 'Return: two linen shirts', fragile: false },
    priceLines: lines(8.9, 12.4, 2.1), createdAt: minutesFromNow(-3), eta: minutesFromNow(48),
    progress: 0, distanceKm: 7.4,
    timeline: timeline('ord_48190', 0, -3, 12, ['Williamsburg', 'Williamsburg', 'Bedford Ave', 'Broadway', 'Union Square', 'Union Square']),
    paymentMethodId: 'pm_apple_pay',
  }),
  make({
    id: 'ord_48177', code: 'CR-48177', status: 'scheduled', service: 'moving', vehicle: 'truck',
    pickup: adr('adr_home'), drop: adr('adr_work'),
    recipient: { name: 'Leila Haddad', phone: '+13475550142' },
    package: { size: 'XL', weightKg: 320, description: 'Two bookshelves and 24 cartons of prints', fragile: true },
    priceLines: lines(149, 86.6, 12.9), createdAt: hoursFromNow(-20), eta: daysFromNow(2),
    courierId: 'cur_dmitri', progress: 0, distanceKm: 6.3,
    timeline: timeline('ord_48177', 0, 2880, 30, ['Williamsburg', 'Williamsburg', 'Williamsburg', 'Delancey St', 'SoHo', 'SoHo']),
    paymentMethodId: 'pm_card_visa',
  }),
  make({
    id: 'ord_48102', code: 'CR-48102', status: 'out_for_delivery', service: 'international', vehicle: 'van',
    pickup: adr('adr_home'), drop: adr('adr_sam'),
    recipient: { name: 'Samir Haddad', phone: '+442079460117' },
    package: { size: 'M', weightKg: 3.4, description: 'Birthday gift box and vinyl records', fragile: true },
    priceLines: lines(29.5, 16.8, 3.65, 0, 'GBP'), createdAt: daysFromNow(-6), eta: hoursFromNow(3),
    courierId: 'cur_elena', progress: 0.91, distanceKm: 5570, international: true,
    timeline: timeline('ord_48102', 4, -8640, 1700, ['Brooklyn Hub', 'Brooklyn Hub', 'JFK Cargo', 'Heathrow T4 Cargo', 'Hackney Depot', 'Hackney']),
    paymentMethodId: 'pm_card_master',
  }),
  make({
    id: 'ord_48151', code: 'CR-48151', status: 'delivered', service: 'courier', vehicle: 'car',
    pickup: adr('adr_work'), drop: adr('adr_home'),
    recipient: { name: 'Leila Haddad', phone: '+13475550142' },
    package: { size: 'M', weightKg: 2.3, description: 'Two framed A3 prints', fragile: true },
    priceLines: lines(6.9, 9.6, 1.95), createdAt: minutesFromNow(-150), eta: minutesFromNow(-95),
    courierId: 'cur_aisha', progress: 1, distanceKm: 6.1,
    timeline: timeline('ord_48151', 5, -150, 11, ['SoHo', 'SoHo', 'Greene St', 'Williamsburg Bridge', 'Williamsburg', 'Williamsburg']),
    paymentMethodId: 'pm_card_visa',
  }),
  make({
    id: 'ord_47988', code: 'CR-47988', status: 'delivered', service: 'courier', vehicle: 'bike',
    pickup: adr('adr_work'), drop: adr('adr_locker'),
    recipient: { name: 'Courio Lockers', phone: '+12125550100' },
    package: { size: 'S', weightKg: 0.8, description: 'Signed lease documents', fragile: false },
    priceLines: lines(5.9, 7.25, 1.65), createdAt: daysFromNow(-2), eta: daysFromNow(-2),
    courierId: 'cur_aisha', progress: 1, distanceKm: 2.9, rating: 5,
    timeline: timeline('ord_47988', 5, -2880, 11, ['SoHo', 'SoHo', 'SoHo', 'Broadway', 'Union Square', 'Union Square']),
    paymentMethodId: 'pm_paywallet',
  }),
  make({
    id: 'ord_47851', code: 'CR-47851', status: 'delivered', service: 'send', vehicle: 'van',
    pickup: adr('adr_books'), drop: adr('adr_home'),
    recipient: { name: 'Leila Haddad', phone: '+13475550142' },
    package: { size: 'L', weightKg: 12.5, description: 'Signed first editions, 14 books', fragile: true },
    priceLines: lines(42.8, 61.35, 5.4, 8), createdAt: daysFromNow(-9), eta: daysFromNow(-7),
    courierId: 'cur_minji', progress: 1, distanceKm: 4130, rating: 4,
    timeline: timeline('ord_47851', 5, -12960, 600, ['Mission District', 'SF Hub', 'SF Hub', 'I-80 East', 'Brooklyn Hub', 'Williamsburg']),
    paymentMethodId: 'pm_card_visa',
  }),
  make({
    id: 'ord_47720', code: 'CR-47720', status: 'delivered', service: 'international', vehicle: 'van',
    pickup: adr('adr_work'), drop: adr('adr_dubai'),
    recipient: { name: 'Mariam Al-Hashimi', phone: '+12125550171' },
    package: { size: 'M', weightKg: 2.1, description: 'Handmade ceramic samples', fragile: true },
    priceLines: lines(118, 62.5, 14.75, 0, 'AED'), createdAt: daysFromNow(-15), eta: daysFromNow(-12),
    courierId: 'cur_minji', progress: 1, distanceKm: 11020, international: true, rating: 5,
    timeline: timeline('ord_47720', 5, -21600, 1400, ['Brooklyn Hub', 'Brooklyn Hub', 'JFK Cargo', 'DXB Cargo Village', 'Dubai Marina', 'Dubai Marina']),
    paymentMethodId: 'pm_card_master',
  }),
  make({
    id: 'ord_47655', code: 'CR-47655', status: 'delivered', service: 'international', vehicle: 'van',
    pickup: adr('adr_home'), drop: adr('adr_berlin'),
    recipient: { name: 'Jonas Becker', phone: '+493023125012' },
    package: { size: 'S', weightKg: 1.1, description: 'Film camera lens', fragile: true },
    priceLines: lines(24.9, 13.4, 2.95, 0, 'EUR'), createdAt: daysFromNow(-16), eta: daysFromNow(-13),
    courierId: 'cur_elena', progress: 1, distanceKm: 6385, international: true, rating: 5,
    timeline: timeline('ord_47655', 5, -23040, 1300, ['Brooklyn Hub', 'Brooklyn Hub', 'JFK Cargo', 'BER Cargo', 'Berlin Mitte Depot', 'Prenzlauer Berg']),
    paymentMethodId: 'pm_google_pay',
  }),
  make({
    id: 'ord_47604', code: 'CR-47604', status: 'cancelled', service: 'ride', vehicle: 'car',
    pickup: adr('adr_home'), drop: adr('adr_work'),
    recipient: { name: 'Leila Haddad', phone: '+13475550142' },
    package: { size: 'S', weightKg: 0.4, description: 'Spare studio keys', fragile: false },
    priceLines: lines(7.8, 10.45, 1.75), createdAt: daysFromNow(-18), eta: daysFromNow(-18),
    progress: 0, distanceKm: 6.3, cancelReason: 'Booked by mistake',
    timeline: timeline('ord_47604', 0, -25920, 6, ['Williamsburg', 'Williamsburg', 'Williamsburg', 'Delancey St', 'SoHo', 'SoHo']),
    paymentMethodId: 'pm_cash',
  }),
  make({
    id: 'ord_47533', code: 'CR-47533', status: 'returned', service: 'courier', vehicle: 'bike',
    pickup: adr('adr_locker'), drop: adr('adr_home'),
    recipient: { name: 'Leila Haddad', phone: '+13475550142' },
    package: { size: 'S', weightKg: 0.6, description: 'Phone case (wrong colour)', fragile: false },
    priceLines: lines(5.9, 8.1, 1.65), createdAt: daysFromNow(-24), eta: daysFromNow(-23),
    courierId: 'cur_marco', progress: 1, distanceKm: 7.4,
    timeline: timeline('ord_47533', 5, -34560, 14, ['Union Square', 'Union Square', 'Broadway', 'Williamsburg Bridge', 'Williamsburg', 'Union Square']),
    paymentMethodId: 'pm_wallet',
  }),
  make({
    id: 'ord_47410', code: 'CR-47410', status: 'cancelled', service: 'truck', vehicle: 'truck',
    pickup: adr('adr_work'), drop: adr('adr_locker'),
    recipient: { name: 'Courio Lockers', phone: '+12125550100' },
    package: { size: 'XL', weightKg: 180, description: 'Exhibition stand panels', fragile: false },
    priceLines: lines(119, 54.7, 9.85), createdAt: daysFromNow(-31), eta: daysFromNow(-31),
    progress: 0, distanceKm: 2.9, cancelReason: 'Event postponed',
    timeline: timeline('ord_47410', 0, -44640, 20, ['SoHo', 'SoHo', 'SoHo', 'Broadway', 'Union Square', 'Union Square']),
    paymentMethodId: 'pm_bank',
  }),
];

export const ACTIVE_STATUSES: OrderStatus[] = ['draft', 'scheduled', 'finding', 'assigned', 'picked_up', 'in_transit', 'out_for_delivery'];
export const COMPLETED_STATUSES: OrderStatus[] = ['delivered', 'returned'];
export const CANCELLED_STATUSES: OrderStatus[] = ['cancelled'];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  finding: 'Finding courier',
  assigned: 'Courier assigned',
  picked_up: 'Picked up',
  in_transit: 'In transit',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

