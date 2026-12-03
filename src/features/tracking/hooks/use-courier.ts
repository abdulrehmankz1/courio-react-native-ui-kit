import { getCourier, getRiderOverview, getRiderReviews, getTracking, ServiceError, useService, type Courier, type Order, type RatingSummary, type RiderReview } from '@/services';

export type CourierReputation = { summary: RatingSummary; reviews: RiderReview[] };
// `eta` is the tracking snapshot the live trip starts from, so the call screen matches tracking.
export type CourierContext = { courier: Courier; order?: Order; eta?: { progress: number; minutes: number }; reputation: CourierReputation };

const SHARES = [
  { label: 'On time', share: 0.52 },
  { label: 'Careful with parcels', share: 0.43 },
  { label: 'Friendly', share: 0.36 },
  { label: 'Great communication', share: 0.22 },
];

// The signed-in rider's own reviews are real fixtures; other couriers get a summary scaled from their trip count.
async function reputationFor(courier: Courier): Promise<CourierReputation> {
  const [overview, own] = await Promise.all([getRiderOverview(), getRiderReviews()]);
  if (overview.rider.id === courier.id) return own;
  const count = Math.round(courier.trips * 0.82);
  return {
    summary: { average: courier.rating, count, distribution: own.summary.distribution, praise: SHARES.map((s) => ({ label: s.label, count: Math.round(count * s.share) })) },
    reviews: [],
  };
}

export async function loadCourierContext(id: string, orderId?: string): Promise<CourierContext> {
  if (!id.startsWith('cur_')) {
    const t = await getTracking(id);
    if (!t.courier) throw new ServiceError('not_found', 'No courier is assigned to this order yet');
    return { courier: t.courier, order: t.order, eta: { progress: t.progress, minutes: t.etaMinutes }, reputation: await reputationFor(t.courier) };
  }
  const [courier, tracking] = await Promise.all([getCourier(id), orderId ? getTracking(orderId) : Promise.resolve(undefined)]);
  return { courier, order: tracking?.order, eta: tracking ? { progress: tracking.progress, minutes: tracking.etaMinutes } : undefined, reputation: await reputationFor(courier) };
}

export const useCourierContext = (id: string, orderId?: string) => useService(() => loadCourierContext(id, orderId), [id, orderId]);
