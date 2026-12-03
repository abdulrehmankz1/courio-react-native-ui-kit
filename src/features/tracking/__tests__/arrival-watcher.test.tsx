import { feedback, sound } from '@/audio';
import { toast } from '@/design-system';
import { ACTIVE_ORDER_ID } from '@/services';
import { rideRequest } from '@/services/fixtures/rider';
import { resetSession, useAuthStore, useHandoffStore, useRoleStore } from '@/store';
import { act, renderHook } from '@/test-utils';

import { handoffKeyOf, onArrivedNotify } from '../../rider/handoff-events';
import { useHandoff } from '../../rider/hooks/use-handoff';
import { dueArrivals, useArrivalClock } from '../arrival-clock';
import { useOrderActivityStore } from '../../orders/store';
import { useArrivalHandoff } from '../hooks/use-arrival-handoff';
import { isTrackingPath, useArrivalWatcher } from '../hooks/use-arrival-watcher';
import { resetTrips, seedTrip } from '../hooks/use-live-progress';

const mockPath = { current: '/home' };
jest.mock('expo-router', () => ({ ...jest.requireActual('expo-router'), usePathname: () => mockPath.current }));

beforeEach(() => {
  jest.useFakeTimers();
  mockPath.current = '/home';
  useHandoffStore.getState().reset();
  useArrivalClock.getState().reset();
  useRoleStore.getState().setRole('customer');
  useAuthStore.setState({ status: 'signedIn', userId: 'usr_leila' });
});
afterEach(() => {
  jest.restoreAllMocks();
  resetTrips();
  useHandoffStore.getState().reset();
  useRoleStore.getState().setRole('customer');
  jest.useRealTimers();
});

describe('rider and customer share one handoff', () => {
  test('the demo job is linked to the active customer order', () => {
    expect(handoffKeyOf(rideRequest)).toBe(ACTIVE_ORDER_ID);
    expect(handoffKeyOf({ id: 'req_x' })).toBe('req_x');
  });

  test('rider notify reaches the customer screen, and the reply reaches the rider', async () => {
    const onArrived = jest.fn();
    const customer = await renderHook(() => useArrivalHandoff({ orderId: ACTIVE_ORDER_ID, status: 'in_transit', arrived: false }, { onArrived, onComing: jest.fn() }));
    const rider = await renderHook(() => useHandoff(handoffKeyOf(rideRequest), 'dropoff'));
    await act(async () => {
      rider.result.current.notify();
    });
    expect(customer.result.current.active).toBe(true);
    expect(onArrived).toHaveBeenCalledTimes(1);
    await act(async () => customer.result.current.coming());
    expect(rider.result.current.phase).toBe('coming');
  });

  test('the rider phone plays a sent cue, not the customer arrival chime', () => {
    const play = jest.spyOn(sound, 'play');
    onArrivedNotify(ACTIVE_ORDER_ID, 'dropoff');
    expect(play).toHaveBeenCalledWith('message-sent', undefined);
    expect(play).not.toHaveBeenCalledWith('courier-arrived', expect.anything());
  });

  test('an arrival is announced only once', () => {
    useHandoffStore.getState().courierArrived(ACTIVE_ORDER_ID, 'dropoff');
    expect(useHandoffStore.getState().announce()).toBe(true);
    expect(useHandoffStore.getState().announce()).toBe(false);
  });
});

describe('useArrivalWatcher', () => {
  test('shows an in-app banner with sound when the customer is elsewhere', async () => {
    const show = jest.spyOn(toast, 'show');
    const chime = jest.spyOn(feedback, 'courierArrived');
    await renderHook(() => useArrivalWatcher());
    await act(async () => onArrivedNotify(ACTIVE_ORDER_ID, 'dropoff'));
    expect(show).toHaveBeenCalledWith(expect.objectContaining({ title: 'Your courier is here', action: expect.objectContaining({ label: 'Track' }) }));
    expect(chime).toHaveBeenCalledTimes(1);
  });

  test('stays quiet on the tracking screen and on the rider phone', async () => {
    const show = jest.spyOn(toast, 'show');
    mockPath.current = `/track/${ACTIVE_ORDER_ID}`;
    const { rerender } = await renderHook(() => useArrivalWatcher());
    await act(async () => onArrivedNotify(ACTIVE_ORDER_ID, 'dropoff'));
    useRoleStore.getState().setRole('rider');
    mockPath.current = '/rider';
    await rerender({});
    expect(show).not.toHaveBeenCalled();
  });

  test('a role switch to customer surfaces an arrival the rider sent', async () => {
    const show = jest.spyOn(toast, 'show');
    useRoleStore.getState().setRole('rider');
    await renderHook(() => useArrivalWatcher());
    await act(async () => onArrivedNotify(ACTIVE_ORDER_ID, 'dropoff'));
    expect(show).not.toHaveBeenCalled();
    await act(async () => useRoleStore.getState().setRole('customer'));
    expect(show).toHaveBeenCalledTimes(1);
  });

  test('finishes a live trip after its tracking screen closed', async () => {
    seedTrip(ACTIVE_ORDER_ID, 1500);
    useArrivalClock.getState().watch(ACTIVE_ORDER_ID, 'dropoff');
    expect(dueArrivals(useArrivalClock.getState().pending)).toEqual([]);
    await renderHook(() => useArrivalWatcher());
    await act(async () => {
      await jest.advanceTimersByTimeAsync(2500);
    });
    expect(useHandoffStore.getState()).toMatchObject({ orderId: ACTIVE_ORDER_ID, phase: 'arrived' });
    expect(useArrivalClock.getState().pending).toEqual({});
  });

  test('stays silent and stops timing once signed out', async () => {
    seedTrip(ACTIVE_ORDER_ID, 1500);
    useArrivalClock.getState().watch(ACTIVE_ORDER_ID, 'dropoff');
    const show = jest.spyOn(toast, 'show');
    await renderHook(() => useArrivalWatcher());
    await act(async () => resetSession());
    await act(async () => {
      await jest.advanceTimersByTimeAsync(2500);
    });
    expect(useArrivalClock.getState().pending).toEqual({});
    expect(useHandoffStore.getState().phase).toBe('idle');
    expect(show).not.toHaveBeenCalled();
  });

  test('a cancelled order drops its arrival timer', async () => {
    seedTrip(ACTIVE_ORDER_ID, 1500);
    useArrivalClock.getState().watch(ACTIVE_ORDER_ID, 'dropoff');
    useOrderActivityStore.getState().patch(ACTIVE_ORDER_ID, { status: 'cancelled' });
    expect(useArrivalClock.getState().pending).toEqual({});
    expect(dueArrivals({ [ACTIVE_ORDER_ID]: 'dropoff' }, Date.now() + 5000)).toEqual([]);
    useOrderActivityStore.getState().reset();
  });

  test('matches both tracking routes', () => {
    expect(isTrackingPath('/track/map/ord_1', 'ord_1')).toBe(true);
    expect(isTrackingPath('/orders/ord_1', 'ord_1')).toBe(false);
  });
});
