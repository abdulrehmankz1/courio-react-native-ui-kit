import { type LiveMapProps } from '@/components';
import { formatDistance, formatDuration, formatTime, type Tracking, type VehicleType } from '@/services';

const SPEED_KMH: Record<VehicleType, number> = { bike: 22, car: 28, van: 26, truck: 24 };

type JourneyMapProps = Pick<LiveMapProps, 'courier' | 'details' | 'origin' | 'pickupLabel' | 'dropLabel' | 'distance' | 'showCourier' | 'snapshot'>;

// Builds the map's labels and callouts from tracking data and the live progress fraction.
export function journeyMapProps({ order, courier, riderStart }: Tracking, { current, etaMinutes, arrived }: { current: number; etaMinutes: number; arrived: boolean }): JourneyMapProps {
  const leg = order.international ? Math.min(order.distanceKm, 12) : order.distanceKm;
  const left = formatDistance(leg * (1 - current));
  return {
    showCourier: !!courier,
    courier: courier
      ? { name: courier.name, vehicle: `${courier.vehicleName} · ${courier.plate}`, detail: arrived ? 'At your door' : `~${SPEED_KMH[courier.vehicle]} km/h · ${etaMinutes} min away` }
      : undefined,
    details: courier
      ? { courier, trip: { orderId: order.id, code: order.code, eta: formatDuration(etaMinutes), destination: `${order.drop.line1}, ${order.drop.area}`, distanceLeft: `${left} left`, progress: current, arrived } }
      : undefined,
    origin: riderStart ? { title: `Left ${riderStart.label.split(',')[0]}`, caption: formatTime(riderStart.startedAt) } : undefined,
    pickupLabel: `${order.pickup.line1}, ${order.pickup.area}`,
    dropLabel: `${order.drop.line1}, ${order.drop.area}`,
    distance: courier ? { covered: formatDistance(leg * current), left } : undefined,
    snapshot: { current, etaMinutes, arrived, legKm: leg },
  };
}
