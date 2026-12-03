import type { RiderStart } from '../types';
import { daysFromNow, hoursFromNow, minutesFromNow } from './base';

// Where each courier began the trip that serves the order (before reaching pickup).
export const riderStarts: Record<string, RiderStart> = {
  ord_48213: { label: 'Nova Hub, SoHo', startedAt: minutesFromNow(-31) },
  ord_48177: { label: 'Courio Fleet Yard, Red Hook', startedAt: daysFromNow(2) },
  ord_48102: { label: 'Hackney Depot', startedAt: hoursFromNow(-1) },
  ord_47988: { label: 'Nova Hub, SoHo', startedAt: daysFromNow(-2) },
};
