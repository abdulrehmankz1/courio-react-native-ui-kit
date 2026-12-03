import { computeQuote, couponDiscount, moneyIn, roundTo, type Currency, type Money, type PriceLine, type VehicleType } from '@/services';

export type HomeSize = 'studio' | 'one' | 'two' | 'three';

export const HOME_SIZES: readonly { value: HomeSize; label: string; short: string; kg: number; hours: number; vehicle: VehicleType }[] = [
  { value: 'studio', label: 'Studio', short: 'Studio', kg: 400, hours: 2, vehicle: 'van' },
  { value: 'one', label: '1 bedroom', short: '1 bed', kg: 900, hours: 3, vehicle: 'van' },
  { value: 'two', label: '2 bedrooms', short: '2 bed', kg: 1600, hours: 4, vehicle: 'truck' },
  { value: 'three', label: '3+ bedrooms', short: '3+ bed', kg: 2500, hours: 6, vehicle: 'truck' },
];

export const HELPER_RATE = 28;
export const STAIRS_FEE = 15;
export const MOVE_DISTANCE_KM = 12;
export const MOVE_PROMO_CAP = 60;

export type MovingInput = { size: HomeSize; helpers: number; elevatorPickup: boolean; elevatorDrop: boolean; coupon?: string; currency?: Currency };

export function movingEstimate(input: MovingInput): { lines: PriceLine[]; total: Money; hours: number; vehicle: VehicleType } {
  const home = HOME_SIZES.find((h) => h.value === input.size) ?? HOME_SIZES[0];
  const currency = input.currency ?? 'USD';
  const usd = (amount: number): Money => moneyIn(amount, currency);
  const transport = computeQuote({ distanceKm: MOVE_DISTANCE_KM, weightKg: home.kg, vehicle: home.vehicle }).total.amount;
  const stairs = (input.elevatorPickup ? 0 : STAIRS_FEE) + (input.elevatorDrop ? 0 : STAIRS_FEE);
  const lines: PriceLine[] = [
    { id: 'transport', label: `${home.vehicle === 'truck' ? 'Truck' : 'Van'} and driver · ${MOVE_DISTANCE_KM} km`, amount: usd(transport), kind: 'base' },
    { id: 'helpers', label: `${input.helpers} ${input.helpers === 1 ? 'helper' : 'helpers'} × ${home.hours} h`, amount: usd(input.helpers * HELPER_RATE * home.hours), kind: 'fee' },
  ];
  if (stairs) lines.push({ id: 'stairs', label: 'Stairs carry', amount: usd(stairs), kind: 'fee' });
  const subtotal = lines.reduce((t, l) => t + l.amount.amount, 0);
  const off = Math.min(usd(MOVE_PROMO_CAP).amount, couponDiscount(input.coupon, subtotal, currency));
  if (off) lines.push({ id: 'discount', label: `Promo ${input.coupon}`, amount: { amount: -off, currency }, kind: 'discount' });
  return { lines, total: { amount: roundTo(lines.reduce((t, l) => t + l.amount.amount, 0), currency), currency }, hours: home.hours, vehicle: home.vehicle };
}
