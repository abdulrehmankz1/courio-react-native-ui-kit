import { OrderStatusTag } from '@/components';
import { getTracking, setServiceLatency } from '@/services';
import { renderWithProviders, resetAppState, screen } from '@/test-utils';

import { liveReplyContext } from '../../chat/use-chat';
import { replyFor } from '../../chat/replies';
import { DEMO_TRIP_MS, resetTrips, seedTrip, tripSnapshot } from '../hooks/use-live-progress';

beforeAll(() => setServiceLatency(0));
afterEach(() => {
  resetTrips();
  resetAppState();
});

describe('one live trip everywhere (A-32)', () => {
  test('a trip nobody started reads the fixture; a started one is shared', () => {
    expect(tripSnapshot('ord_x', 0.4, 14)).toEqual({ progress: 0.4, etaMinutes: 14, arrived: false });
    seedTrip('ord_x', DEMO_TRIP_MS / 2);
    const half = tripSnapshot('ord_x', 0.4, 14);
    expect(half.progress).toBeCloseTo(0.7, 1);
    expect(half.etaMinutes).toBe(7);
    seedTrip('ord_x', 0);
    expect(tripSnapshot('ord_x', 0.4, 14)).toMatchObject({ progress: 1, etaMinutes: 0, arrived: true });
  });

  test('the courier chat reply follows the trip: minutes left, then at the door', async () => {
    const tracking = await getTracking('ord_48213');
    const base = { participant: 'courier' as const, etaMinutes: tracking.etaMinutes };
    seedTrip('ord_48213', DEMO_TRIP_MS / 2);
    const mid = liveReplyContext(base, tracking);
    expect(replyFor('How far are you?', mid)).toContain(`About ${mid.etaMinutes} min away`);
    expect(mid.etaMinutes).toBeLessThan(tracking.etaMinutes);
    seedTrip('ord_48213', 0);
    expect(replyFor('How far are you?', liveReplyContext(base, tracking))).toBe('I’m at your door now.');
  });

  test('order status reads "At your door" once the trip arrived, like tracking', async () => {
    await renderWithProviders(<OrderStatusTag status="in_transit" arrived />);
    expect(screen.getByText('At your door')).toBeOnTheScreen();
  });
});
