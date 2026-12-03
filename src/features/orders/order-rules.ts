import type { TimelineStep } from '@/components';
import { formatDate, formatTime, MINUTE_MS, roundTo, type Money, type Order, type OrderFilter, type OrderStatus } from '@/services';

const LIVE: readonly OrderStatus[] = ['assigned', 'picked_up', 'in_transit', 'out_for_delivery'];
const CANCELLABLE: readonly OrderStatus[] = ['draft', 'scheduled', 'finding', 'assigned'];
// Once the courier has the parcel the window is fixed; support can still reroute it.
const RESCHEDULABLE: readonly OrderStatus[] = ['scheduled', 'finding', 'assigned'];

export const isLive = (status: OrderStatus) => LIVE.includes(status);
export const canCancel = (order: Order) => CANCELLABLE.includes(order.status);
export const canReschedule = (order: Order) => RESCHEDULABLE.includes(order.status);
export const canReturn = (order: Order) => order.status === 'delivered';
export const canClaim = (order: Order) => order.status === 'delivered' || order.status === 'returned';
export const canRate = (order: Order) => order.status === 'delivered' && !order.rating && !!order.courierId;
export const canTip = (order: Order) => order.status === 'delivered' && !!order.courierId;

export type OrderAction = 'return' | 'claim' | 'rate' | 'tip' | 'reschedule';

const ELIGIBLE: Record<OrderAction, (order: Order) => boolean> = { return: canReturn, claim: canClaim, rate: canRate, tip: canTip, reschedule: canReschedule };

export const canDo = (action: OrderAction, order: Order) => ELIGIBLE[action](order);

// Why a deep-linked action is not available for this order, in the user's words.
export function blockedReason(action: OrderAction, order: Order): string {
  if (action === 'rate' && order.rating) return `${order.code} is already rated. Thanks for the feedback.`;
  if (action === 'tip' || action === 'rate') return `You can ${action === 'tip' ? 'tip' : 'rate'} once ${order.code} is delivered by a courier.`;
  if (action === 'reschedule') return `${order.code} is already with the courier, so its delivery time can't change. Message the courier or contact support.`;
  if (action === 'claim') return `Claims open once ${order.code} is delivered or returned.`;
  return `Returns open once ${order.code} is delivered.`;
}

export function filterOf(status: OrderStatus): OrderFilter {
  if (status === 'cancelled') return 'cancelled';
  if (status === 'delivered' || status === 'returned') return 'completed';
  return 'active';
}

export function cancellationFee(order: Order): Money | null {
  if (order.status !== 'assigned') return null;
  return { amount: Math.max(2, roundTo(order.total.amount * 0.15, order.total.currency)), currency: order.total.currency };
}

// The step matching the current status is the live one; later steps carry no fixed times, only the ETA on the last.
export function timelineSteps(order: Order): TimelineStep[] {
  const finished = order.status === 'delivered' || order.status === 'returned';
  const current = order.timeline.findIndex((e) => e.status === order.status);
  const last = order.timeline.length - 1;
  const stamp = (iso: string) => (formatDate(iso) === formatDate(order.eta) ? formatTime(iso) : formatDate(iso, { time: true }));
  const steps = order.timeline.map((e, i) => {
    const done = finished || (current >= 0 ? i < current : e.done);
    const live = !finished && i === current;
    const time = done || live ? stamp(e.at) : i === last ? `~${stamp(order.eta)}` : undefined;
    return { id: e.id, title: e.title, description: done ? `${e.location} · ${e.description}` : e.description, time, done };
  });
  if (order.status !== 'cancelled') return steps;
  const placed = steps[0] ? [{ ...steps[0], done: true }] : [];
  return [...placed, { id: `${order.id}_cancelled`, title: 'Cancelled', description: order.cancelReason ?? 'Cancelled before pickup. Any charge was refunded.', done: true }];
}

// Support case ids are unique per order and minute, so two reports never share one.
export const caseNumber = (order: Order, at = Date.now()) => `CS-${order.code.replace(/\D/g, '')}-${String(Math.floor(at / MINUTE_MS) % 10_000).padStart(4, '0')}`;
