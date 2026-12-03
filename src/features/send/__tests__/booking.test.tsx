import { createOrder, getOrders, getTracking, matchCourier } from '@/services';
import { useSendDraftStore } from '@/store';
import { advanceTime, renderRoute, resetAppState, screen } from '@/test-utils/router';

import { orderInputFromDraft } from '../send-logic';

jest.setTimeout(60_000);

const home = { id: 'adr_home', label: 'Home', line1: '214 Bedford Ave, Apt 5C', area: 'Williamsburg', city: 'New York', country: 'United States', lat: 40.7178, lng: -73.9577, contactName: 'Leila Haddad', phone: '+13475550142', isDefault: true, kind: 'home' as const };
const studio = { ...home, id: 'adr_work', label: 'Studio', line1: '88 Greene St', area: 'SoHo', lat: 40.7243, lng: -74.0018, isDefault: false, kind: 'work' as const };

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  useSendDraftStore.getState().reset();
  jest.useRealTimers();
});

describe('booking a draft', () => {
  test('needs both route points', () => {
    expect(orderInputFromDraft(useSendDraftStore.getState())).toBeNull();
  });

  test('keeps the chosen vehicle, route and price, and stores the order', async () => {
    const s = useSendDraftStore.getState();
    s.setPickup(studio);
    s.setDrop(home);
    s.setVehicle('veh_car');
    s.setPackage({ description: 'Prints', weightKg: 3 });
    const input = orderInputFromDraft(useSendDraftStore.getState());
    expect(input).toMatchObject({ vehicle: 'car', recipient: { name: 'Leila Haddad' } });
    const pending = createOrder(input!);
    await jest.advanceTimersByTimeAsync(600);
    const { order, courier } = await pending;
    expect(courier).toEqual(matchCourier('car', 'New York'));
    expect(order).toMatchObject({ status: 'assigned', vehicle: 'car', total: input!.quote.total, courierId: courier.id });
    const active = getOrders('active');
    const tracking = getTracking(order.id);
    await jest.advanceTimersByTimeAsync(1000);
    expect((await active).map((o) => o.id)).toContain(order.id);
    expect((await tracking).courier?.id).toBe(courier.id);
  });

  test('finding opens tracking for the booked order, not the demo one', async () => {
    const s = useSendDraftStore.getState();
    s.setPickup(studio);
    s.setDrop(home);
    s.setVehicle('veh_van');
    const router = await renderRoute('/send/finding');
    await advanceTime(6000);
    expect(screen.getAllByText(/accepted/).length).toBeGreaterThan(0);
    await advanceTime(3000);
    expect(router.getPathname()).toMatch(/^\/track\/ord_483\d\d$/);
    expect(useSendDraftStore.getState().pickup).toBeNull();
  });
});
