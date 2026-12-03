import { useEffect, useRef } from 'react';

import type { OrderStatus } from '@/services/types';
import { useHandoffStore, type HandoffPhase } from '@/store/handoff';
import { useRoleStore } from '@/store/role';

import { announce } from './announce';
import { progressLine } from './map-summary';
import { useA11y } from './use-a11y';

const STATUS_LINES: Partial<Record<OrderStatus, string>> = {
  scheduled: 'Order scheduled',
  finding: 'Looking for a courier',
  assigned: 'Courier assigned',
  picked_up: 'Order picked up',
  in_transit: 'Order on the way',
  out_for_delivery: 'Out for delivery',
  delivered: 'Order delivered',
  cancelled: 'Order cancelled',
  returned: 'Order returned to sender',
};

export const orderStatusLine = (status: OrderStatus) => STATUS_LINES[status];

export type AnnounceRole = 'customer' | 'rider';

export function handoffLine(phase: HandoffPhase, role: AnnounceRole, extraMinutes = 0): string | undefined {
  switch (phase) {
    case 'arrived':
      return role === 'customer' ? 'Your courier is here' : 'You have arrived. The customer has been told';
    case 'coming':
      return role === 'customer' ? 'Your courier knows you are on the way' : 'Customer is on the way';
    case 'needsTime':
      return role === 'customer' ? `Your courier will wait ${extraMinutes} more minutes` : `Customer needs ${extraMinutes} more minutes`;
    case 'completed':
      return 'Parcel handed over';
    default:
      return undefined;
  }
}

// Distance steps (metres) that earn a spoken update as the courier closes in.
export const DISTANCE_MILESTONES = [2000, 1000, 600, 300, 100] as const;

// The milestone crossed moving from `prev` to `next` metres, or null; only approaching counts.
export function crossedMilestone(prev: number | undefined, next: number, steps: readonly number[] = DISTANCE_MILESTONES) {
  if (prev === undefined || next >= prev) return null;
  const crossed = steps.filter((s) => prev > s && next <= s);
  return crossed.length ? Math.min(...crossed) : null;
}

// Global: speaks handoff events (courier here, customer coming, handed over) wherever the user is.
export function useHandoffAnnouncements() {
  const { screenReader } = useA11y();
  const phase = useHandoffStore((s) => s.phase);
  const extraMinutes = useHandoffStore((s) => s.extraMinutes);
  const role = useRoleStore((s) => s.role);
  const previous = useRef(phase);
  useEffect(() => {
    const was = previous.current;
    previous.current = phase;
    if (!screenReader || was === phase) return;
    const line = handoffLine(phase, role === 'rider' ? 'rider' : 'customer', extraMinutes);
    if (line) announce(line, { priority: phase === 'arrived' ? 'high' : 'default' });
  }, [extraMinutes, phase, role, screenReader]);
}

export type OrderAnnouncementInput = {
  status?: OrderStatus;
  // Live distance to the destination; milestones are announced as it shrinks.
  distanceMeters?: number;
  headingDegrees?: number;
  subject?: string;
};

// Per screen (tracking, rider navigation): speaks status changes and approach milestones.
export function useOrderAnnouncements({ status, distanceMeters, headingDegrees, subject = 'Rider' }: OrderAnnouncementInput) {
  const { screenReader } = useA11y();
  const lastStatus = useRef(status);
  const lastDistance = useRef(distanceMeters);
  useEffect(() => {
    const was = lastStatus.current;
    lastStatus.current = status;
    if (!screenReader || !status || was === status || was === undefined) return;
    const line = orderStatusLine(status);
    if (line) announce(line);
  }, [screenReader, status]);
  useEffect(() => {
    const was = lastDistance.current;
    if (distanceMeters === undefined) return;
    lastDistance.current = distanceMeters;
    if (!screenReader) return;
    if (crossedMilestone(was, distanceMeters) !== null) announce(progressLine(subject, distanceMeters, headingDegrees), { priority: 'low' });
  }, [distanceMeters, headingDegrees, screenReader, subject]);
}
