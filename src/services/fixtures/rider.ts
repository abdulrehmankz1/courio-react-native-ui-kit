import type { Address, EarningsRange, EarningsSummary, HistoryTrip, PayoutOverview, RatingSummary, RideRequest, RiderDocument, RiderOverview, RiderReview, RiderVehicle, Shift, Zone } from '../types';
import { couriers } from './couriers';
import { daysFromNow, minutesFromNow, usd } from './base';
import { ACTIVE_ORDER_ID } from './orders';

const point = (id: string, line1: string, area: string, contactName: string): Address => ({
  id, label: area, line1, area, city: 'New York', country: 'United States', lat: 40.72, lng: -73.99, contactName, phone: '+12125550111', isDefault: false, kind: 'other',
});

export const riderOverview: RiderOverview = {
  rider: couriers[0],
  stats: {
    todayEarnings: usd(186.4),
    weekEarnings: usd(1_184.75),
    trips: 14,
    onlineHours: 6.4,
    acceptanceRate: 0.93,
    rating: 4.92,
    cashInHand: usd(42.6),
    level: 'Gold courier',
  },
  zone: 'Lower Manhattan',
  online: false,
  goal: { trips: 20, done: 14, bonus: usd(25) },
};

export const rideRequest: RideRequest = {
  id: 'req_5521',
  orderId: ACTIVE_ORDER_ID,
  service: 'courier',
  pickup: point('rq_p', '145 Mulberry St', 'Little Italy', 'Lina & Rose Boutique'),
  drop: point('rq_d', '560 Dean St, Apt 2R', 'Prospect Heights', 'Chloé Martin'),
  distanceKm: 6.8,
  pickupDistanceKm: 1.1,
  fare: usd(14.85),
  expiresInSec: 25,
  package: { size: 'M', weightKg: 2.3, description: 'Boxed clothing order', fragile: false },
  customerName: 'Chloé Martin',
  customerRating: 4.8,
};

// Follow-up offers once the first job is done, so the same request never comes back right away.
export const nextRideRequests: RideRequest[] = [
  {
    id: 'req_5522',
    service: 'courier',
    pickup: point('rq_p2', '88 Spring St', 'SoHo', 'Arlo Coffee Roasters'),
    drop: point('rq_d2', '214 Bedford Ave', 'Williamsburg', 'Marcus Lee'),
    distanceKm: 4.9,
    pickupDistanceKm: 0.8,
    fare: usd(12.4),
    expiresInSec: 25,
    package: { size: 'S', weightKg: 1.2, description: 'Coffee beans, two bags', fragile: false },
    customerName: 'Marcus Lee',
    customerRating: 4.9,
  },
  {
    id: 'req_5523',
    service: 'courier',
    pickup: point('rq_p3', '31 Greenwich Ave', 'West Village', 'Petal & Stem'),
    drop: point('rq_d3', '75 Henry St, Apt 6C', 'Brooklyn Heights', 'Priya Shah'),
    distanceKm: 5.6,
    pickupDistanceKm: 1.4,
    fare: usd(16.2),
    expiresInSec: 25,
    package: { size: 'M', weightKg: 3.1, description: 'Flower arrangement in a vase', fragile: true },
    customerName: 'Priya Shah',
    customerRating: 4.7,
  },
];

const daily = [
  { label: '8a', value: 0 }, { label: '10a', value: 32.5 }, { label: '12p', value: 61.2 }, { label: '2p', value: 28.75 },
  { label: '4p', value: 21.4 }, { label: '6p', value: 42.55 }, { label: '8p', value: 0 },
];
const weekly = [
  { label: 'Mon', value: 154.3 }, { label: 'Tue', value: 178.9 }, { label: 'Wed', value: 132.6 }, { label: 'Thu', value: 221.15 },
  { label: 'Fri', value: 209.4 }, { label: 'Sat', value: 102 }, { label: 'Sun', value: 186.4 },
];

export const earnings: Record<EarningsRange, EarningsSummary> = {
  daily: { range: 'daily', total: usd(186.4), trips: 14, tips: usd(21.5), incentives: usd(15), series: daily },
  weekly: { range: 'weekly', total: usd(1_184.75), trips: 88, tips: usd(96.25), incentives: usd(80), series: weekly },
};

export const shifts: Shift[] = [
  { id: 'sh_1', day: 'Today', date: daysFromNow(0), start: '12:00', end: '16:00', zone: 'Lower Manhattan', status: 'booked', bonus: usd(12) },
  { id: 'sh_2', day: 'Today', date: daysFromNow(0), start: '18:00', end: '22:00', zone: 'Williamsburg', status: 'available', bonus: usd(18) },
  { id: 'sh_3', day: 'Thu', date: daysFromNow(1), start: '09:00', end: '13:00', zone: 'Midtown', status: 'available' },
  { id: 'sh_4', day: 'Thu', date: daysFromNow(1), start: '19:00', end: '23:00', zone: 'Lower Manhattan', status: 'full', bonus: usd(20) },
  { id: 'sh_5', day: 'Fri', date: daysFromNow(2), start: '13:00', end: '17:00', zone: 'Park Slope', status: 'booked' },
  { id: 'sh_6', day: 'Tue', date: daysFromNow(-1), start: '17:00', end: '21:00', zone: 'Astoria', status: 'completed' },
];

export const zones: Zone[] = [
  { id: 'zn_1', name: 'SoHo', demand: 'surge', multiplier: 1.6, x: 0.52, y: 0.38, activeRequests: 42 },
  { id: 'zn_2', name: 'Williamsburg', demand: 'high', multiplier: 1.3, x: 0.74, y: 0.64, activeRequests: 27 },
  { id: 'zn_3', name: 'Midtown', demand: 'medium', multiplier: 1.1, x: 0.28, y: 0.7, activeRequests: 15 },
  { id: 'zn_4', name: 'Park Slope', demand: 'high', multiplier: 1.25, x: 0.43, y: 0.58, activeRequests: 22 },
  { id: 'zn_5', name: 'Upper West Side', demand: 'low', multiplier: 1, x: 0.4, y: 0.22, activeRequests: 6 },
  { id: 'zn_6', name: 'Astoria', demand: 'medium', multiplier: 1.05, x: 0.16, y: 0.86, activeRequests: 11 },
];

export const riderDocuments: RiderDocument[] = [
  { id: 'doc_id', kind: 'national_id', title: 'National ID or passport', description: 'Clear photo, all four corners visible', status: 'approved' },
  { id: 'doc_license', kind: 'drivers_license', title: "Driver's license", description: 'Valid for the vehicle you will use', status: 'in_review' },
  { id: 'doc_reg', kind: 'vehicle_registration', title: 'Vehicle registration', description: 'Current registration card or certificate', status: 'rejected', note: 'Photo was blurry. Please retake in daylight.' },
  { id: 'doc_ins', kind: 'insurance', title: 'Insurance certificate', description: 'Commercial or courier cover', status: 'missing' },
];

const at = minutesFromNow;
const days = daysFromNow;

const historyTrip = (id: string, from: string, to: string, when: number, km: number, min: number, fare: number, tip = 0, rating?: number, incentive = 0): HistoryTrip => ({
  id,
  code: `CO-${48000 + Number(id.slice(2))}`,
  from,
  to,
  at: at(when),
  distanceKm: km,
  durationMin: min,
  fare: usd(fare),
  tip: usd(tip),
  incentive: usd(incentive),
  status: 'delivered',
  rating,
});

export const riderHistory: HistoryTrip[] = [
  historyTrip('tr14', 'Little Italy', 'Prospect Heights', -42, 6.8, 31, 14.85, 3, 5),
  historyTrip('tr13', 'Chelsea Market', 'West Village', -105, 2.4, 14, 8.2, 2, 5, 2),
  historyTrip('tr12', 'Tribeca', 'Dumbo', -168, 3.9, 22, 10.6, 0, 4),
  historyTrip('tr11', 'SoHo', 'Williamsburg', -250, 5.6, 29, 13.4, 4, 5, 3),
  {
    ...historyTrip('tr10', 'Midtown East', 'Murray Hill', -330, 1.8, 0, 3, 0),
    status: 'cancelled',
    note: 'Customer cancelled after pickup was confirmed. Compensation paid.',
  },
  historyTrip('tr09', 'East Village', 'Lower East Side', -1440 - 120, 1.6, 11, 6.9, 1, 5),
  historyTrip('tr08', 'Greenpoint', 'Long Island City', -1440 - 210, 4.7, 24, 11.75, 0, 5, 2),
  historyTrip('tr07', 'Union Square', 'Gramercy', -1440 - 300, 1.2, 9, 5.8, 2, 4),
  historyTrip('tr06', 'Park Slope', 'Cobble Hill', -2880 - 100, 2.9, 17, 8.95, 0, 5),
  historyTrip('tr05', 'Astoria', 'Sunnyside', -2880 - 190, 3.2, 18, 9.3, 3, 5),
  historyTrip('tr04', 'Harlem', 'Upper West Side', -4320 - 140, 4.1, 23, 10.9, 0, 5),
];

export const riderVehicle: RiderVehicle = {
  type: 'bike',
  name: 'Electric scooter',
  plate: 'NY 4471-EB',
  year: 2024,
  capacityKg: 15,
  maxSize: 'Medium box',
  insuranceProvider: 'Metro Courier',
  insuranceExpires: days(94),
  registrationExpires: days(212),
  inspectionDue: days(21),
};

// The verified vehicle first, then the ones a rider can switch to.
export const riderVehicles: RiderVehicle[] = [
  riderVehicle,
  { ...riderVehicle, type: 'car', name: 'Compact hatchback', plate: 'NY KTR-2290', year: 2021, capacityKg: 120, maxSize: 'Large box' },
  { ...riderVehicle, type: 'van', name: 'Cargo van', plate: 'NY 63-VAN-8', year: 2022, capacityKg: 650, maxSize: 'Extra large, pallets' },
];

export const riderReviews: RiderReview[] = [
  { id: 'rv1', customer: 'Chloé M.', rating: 5, text: 'Called ahead when the lift was out and carried the box up four floors.', tags: ['Friendly', 'Careful'], at: days(-1) },
  { id: 'rv2', customer: 'Tomás R.', rating: 5, text: 'Arrived early and the parcel was spotless.', tags: ['On time'], at: days(-2) },
  { id: 'rv3', customer: 'Nadia K.', rating: 4, text: 'Great, though the building entrance was hard to find.', tags: ['Polite'], at: days(-4) },
];

export const riderRatings: RatingSummary = {
  average: 4.92,
  count: 2318,
  distribution: [0.003, 0.007, 0.02, 0.09, 0.88],
  praise: [
    { label: 'On time', count: 1204 },
    { label: 'Careful with parcels', count: 986 },
    { label: 'Friendly', count: 842 },
    { label: 'Great communication', count: 517 },
  ],
};

export const payoutOverview: PayoutOverview = {
  available: usd(412.3),
  pending: usd(96.4),
  cashInHand: usd(42.6),
  nextAutoPayout: days(5),
  methods: [
    { id: 'pm_instant', kind: 'card', label: 'Visa debit', detail: '•••• 4821', speed: 'Instant, within minutes', feeRate: 0.015, feeMin: 0.5 },
    { id: 'pm_bank', kind: 'bank', label: 'Checking account', detail: '•••• 0147', speed: '1 to 2 business days', feeRate: 0, feeMin: 0 },
  ],
};

export const upcomingShifts: Shift[] = [
  { id: 'sh_7', day: 'Sat', date: days(3), start: '11:00', end: '15:00', zone: 'SoHo', status: 'available', bonus: usd(15) },
  { id: 'sh_8', day: 'Sat', date: days(3), start: '17:00', end: '21:00', zone: 'Williamsburg', status: 'available', bonus: usd(22) },
  { id: 'sh_9', day: 'Sun', date: days(4), start: '10:00', end: '14:00', zone: 'Park Slope', status: 'available' },
  { id: 'sh_10', day: 'Mon', date: days(5), start: '07:00', end: '11:00', zone: 'Midtown', status: 'available', bonus: usd(10) },
  { id: 'sh_11', day: 'Mon', date: days(5), start: '16:00', end: '20:00', zone: 'Lower Manhattan', status: 'available' },
];

export const monthlyEarnings: EarningsSummary = {
  range: 'weekly',
  total: usd(4_912.4),
  trips: 361,
  tips: usd(402.8),
  incentives: usd(318),
  series: [
    { label: 'W1', value: 1198.6 },
    { label: 'W2', value: 1264.5 },
    { label: 'W3', value: 1189.2 },
    { label: 'W4', value: 1260.1 },
  ],
};
