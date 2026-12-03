import { delay } from './api';
import * as fx from './fixtures';
import { ServiceError } from './errors';
import { clockNow, MINUTE_MS, minutesAfter } from './time';
import type { Address, Courier, ISODate, Order, PackageInfo, Quote, Recipient, ServiceType, VehicleType } from './types';

export type NewOrderInput = {
  service: ServiceType;
  vehicle: VehicleType;
  pickup: Address;
  drop: Address;
  recipient: Recipient;
  package: PackageInfo;
  quote: Quote;
  distanceKm: number;
  paymentMethodId?: string | null;
  international?: boolean;
  scheduledAt?: ISODate;
};

export type Booking = { order: Order; courier: Courier; pickupEtaMin: number };

// Minutes for the matched courier to reach the pickup, by vehicle size.
const PICKUP_LEAD_MIN: Record<VehicleType, number> = { bike: 6, car: 8, van: 12, truck: 18 };

let nextNumber = 48300;

export const matchCourier = (vehicle: VehicleType, city: string): Courier =>
  fx.couriers.find((c) => c.vehicle === vehicle && c.city === city) ?? fx.couriers.find((c) => c.vehicle === vehicle) ?? fx.couriers[0];

// Turns a booked draft into a stored order with an assigned courier; it then shows in orders and tracking.
export async function createOrder(input: NewOrderInput): Promise<Booking> {
  await delay(500);
  if (!input.pickup || !input.drop) throw new ServiceError('invalid', 'Pickup and drop-off are required');
  const n = nextNumber++;
  const id = `ord_${n}`;
  const courier = matchCourier(input.vehicle, input.pickup.city);
  const pickupEtaMin = PICKUP_LEAD_MIN[input.vehicle];
  const startMin = input.scheduledAt ? Math.max(0, Math.round((Date.parse(input.scheduledAt) - clockNow()) / MINUTE_MS)) : 0;
  const scheduled = startMin > 30;
  const order: Order = {
    id,
    code: `CR-${n}`,
    status: scheduled ? 'scheduled' : 'assigned',
    service: input.service,
    vehicle: input.vehicle,
    pickup: input.pickup,
    drop: input.drop,
    recipient: input.recipient,
    package: input.package,
    priceLines: input.quote.lines,
    total: input.quote.total,
    createdAt: minutesAfter(0),
    eta: minutesAfter(startMin + input.quote.etaMin),
    courierId: courier.id,
    progress: 0,
    distanceKm: input.distanceKm,
    timeline: fx.timeline(id, scheduled ? 0 : 1, startMin, Math.max(1, Math.round(input.quote.etaMin / 5)), [input.pickup.area, input.pickup.area, input.pickup.area, input.pickup.area, input.drop.area, input.drop.area]),
    paymentMethodId: input.paymentMethodId ?? 'pm_wallet',
    international: input.international || undefined,
  };
  fx.orders.unshift(order);
  return JSON.parse(JSON.stringify({ order, courier, pickupEtaMin })) as Booking;
}
