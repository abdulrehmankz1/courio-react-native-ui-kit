import { formatTimer, type Courier } from '@/services';
import { useHandoffStore } from '@/store';
import { act, fireEvent, renderHook, renderWithProviders, screen } from '@/test-utils';
import { advanceTime, renderRoute, resetAppState } from '@/test-utils/router';
// After the router utils on purpose: loading the whole barrel first breaks Reanimated mappers in this file.
import { ArrivalCard, arrivalMessage, COMING_MESSAGE } from '@/components';

import { useOrderActivityStore } from '../../orders/store';
import { handoffStageFor, NEED_TIME_MIN, useArrivalHandoff } from '../hooks/use-arrival-handoff';
import { resetTrips, seedTrip } from '../hooks/use-live-progress';

jest.mock('expo-router', () => {
  const actual = jest.requireActual('expo-router');
  const replace = jest.fn();
  const proxy = new Proxy(actual.router, { get: (target, key) => (key === 'replace' && mockRouterStub.enabled ? replace : Reflect.get(target, key)) });
  return { ...actual, router: proxy };
});
const mockRouterStub = { enabled: false };

// Route tests import the whole app tree on first render (~2 s cold, more on a loaded CI runner).
jest.setTimeout(20_000);

const courier: Courier = {
  id: 'cur_marco',
  name: 'Marco Rinaldi',
  initials: 'MR',
  rating: 4.92,
  trips: 2318,
  vehicle: 'bike',
  vehicleName: 'Electric scooter · Red',
  plate: 'NY 4471-EB',
  phone: '+19175550128',
  languages: ['English'],
  joinedAt: '2024-06-01T10:00:00Z',
  city: 'New York',
};

beforeEach(() => {
  jest.useFakeTimers();
  useHandoffStore.getState().reset();
});
afterEach(() => {
  resetAppState();
  resetTrips();
  useOrderActivityStore.getState().reset();
  useHandoffStore.getState().reset();
  jest.useRealTimers();
});

describe('useArrivalHandoff', () => {
  test('arrival is reported exactly once per order', async () => {
    const onArrived = jest.fn();
    const { rerender, result } = await renderHook((props: { arrived: boolean }) => useArrivalHandoff({ orderId: 'ord_48213', status: 'in_transit', arrived: props.arrived }, { onArrived }), {
      initialProps: { arrived: false },
    });
    expect(result.current.active).toBe(false);
    expect(useHandoffStore.getState().phase).toBe('idle');
    await rerender({ arrived: true });
    await rerender({ arrived: true });
    await rerender({ arrived: false });
    await rerender({ arrived: true });
    expect(onArrived).toHaveBeenCalledTimes(1);
    expect(result.current).toMatchObject({ phase: 'arrived', stage: 'dropoff', active: true });
  });

  test('needs time, then coming, then handed over', async () => {
    mockRouterStub.enabled = true;
    const onComing = jest.fn();
    const { result } = await renderHook(() => useArrivalHandoff({ orderId: 'ord_48213', status: 'out_for_delivery', arrived: true }, { onArrived: jest.fn(), onComing }));
    await act(async () => result.current.needTime());
    expect(useHandoffStore.getState()).toMatchObject({ phase: 'needsTime', extraMinutes: NEED_TIME_MIN });
    expect(result.current.active).toBe(true);
    await act(async () => result.current.coming());
    expect(useHandoffStore.getState().phase).toBe('coming');
    expect(onComing).toHaveBeenCalledTimes(1);
    await act(async () => result.current.handedOver());
    expect(useHandoffStore.getState().phase).toBe('completed');
    expect(result.current.active).toBe(false);
    expect(useOrderActivityStore.getState().patches.ord_48213).toEqual({ status: 'delivered' });
    mockRouterStub.enabled = false;
  });

  test('pickup hand-over marks the parcel picked up', async () => {
    const { result } = await renderHook(() => useArrivalHandoff({ orderId: 'ord_1', status: 'assigned', arrived: true }, { onArrived: jest.fn() }));
    expect(result.current.stage).toBe('pickup');
    await act(async () => result.current.coming());
    await act(async () => result.current.handedOver());
    expect(useOrderActivityStore.getState().patches.ord_1).toEqual({ status: 'picked_up' });
  });

  test('a new order starts a fresh hand-off', async () => {
    useHandoffStore.getState().courierArrived('ord_other', 'dropoff');
    useHandoffStore.getState().complete();
    const { result } = await renderHook(() => useArrivalHandoff({ orderId: 'ord_48213', status: 'in_transit', arrived: true }, { onArrived: jest.fn() }));
    expect(result.current).toMatchObject({ orderId: 'ord_48213', phase: 'arrived', active: true });
  });

  test('stage follows order status and copy matches it', () => {
    expect(handoffStageFor('assigned')).toBe('pickup');
    expect(handoffStageFor('out_for_delivery')).toBe('dropoff');
    expect(arrivalMessage('pickup')).toBe('Your courier has arrived — please hand over your parcel.');
    expect(arrivalMessage('dropoff')).toBe('Your courier has arrived — please collect your parcel.');
    expect(formatTimer(125)).toBe('02:05');
  });
});

describe.each(['light', 'dark'] as const)('ArrivalCard %s', (scheme) => {
  test('arrived and coming phases', async () => {
    const props = {
      stage: 'dropoff' as const,
      courier,
      orderCode: 'CR-48213',
      arrivedAt: Date.now(),
      extraMinutes: 0,
      onComing: jest.fn(),
      onNeedTime: jest.fn(),
      onHandedOver: jest.fn(),
      onCall: jest.fn(),
      onChat: jest.fn(),
    };
    const { rerender } = await renderWithProviders(<ArrivalCard {...props} phase="arrived" />, { scheme, preset: scheme === 'dark' ? 'mono' : 'courio' });
    expect(screen.getByText(arrivalMessage('dropoff'))).toBeTruthy();
    expect(screen.getByText('CR-48213')).toBeTruthy();
    await fireEvent.press(screen.getByText('Need 2 more minutes'));
    expect(props.onNeedTime).toHaveBeenCalled();
    await fireEvent.press(screen.getByText('I’m coming'));
    expect(props.onComing).toHaveBeenCalled();
    await rerender(<ArrivalCard {...props} phase="needsTime" extraMinutes={2} />);
    expect(screen.getByText('Marco will wait 2 more min')).toBeTruthy();
    await rerender(<ArrivalCard {...props} phase="coming" />);
    expect(screen.getByText(COMING_MESSAGE)).toBeTruthy();
    await fireEvent.press(screen.getByText('Parcel handed over'));
    expect(props.onHandedOver).toHaveBeenCalled();
  });

  test('waiting timer counts up', async () => {
    const props = {
      stage: 'pickup' as const,
      courier,
      orderCode: 'CR-48213',
      arrivedAt: Date.now(),
      extraMinutes: 0,
      onComing: jest.fn(),
      onNeedTime: jest.fn(),
      onHandedOver: jest.fn(),
      onCall: jest.fn(),
      onChat: jest.fn(),
    };
    await renderWithProviders(<ArrivalCard {...props} phase="arrived" />, { scheme });
    expect(screen.getByText(arrivalMessage('pickup'))).toBeTruthy();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(65_000);
    });
    expect(screen.getByText('Waiting 01:05')).toBeTruthy();
  });
});

// Route tests start trips near arrival with reduced motion, so they advance seconds of fake time instead of 90 s of UI-thread loops.
const ARRIVES_IN_MS = 8000;

test('tracking: arrival card, I’m coming, hand-over opens delivered', async () => {
  seedTrip('ord_48213', ARRIVES_IN_MS);
  await renderRoute('/track/ord_48213', { motion: 'reduced' });
  expect(screen.queryByText(arrivalMessage('dropoff'))).toBeNull();
  await advanceTime(ARRIVES_IN_MS);
  expect(screen.getByText(arrivalMessage('dropoff'))).toBeTruthy();
  expect(useHandoffStore.getState()).toMatchObject({ orderId: 'ord_48213', phase: 'arrived', stage: 'dropoff' });
  await fireEvent.press(screen.getByText('I’m coming'));
  expect(screen.getByText(COMING_MESSAGE)).toBeTruthy();
  await fireEvent.press(screen.getByText('Parcel handed over'));
  await advanceTime(1500);
  expect(useHandoffStore.getState().phase).toBe('completed');
  expect(screen.getAllByText('Delivered', { exact: false }).length).toBeGreaterThan(0);
});

test('full-screen map shows the same arrival card', async () => {
  seedTrip('ord_48213', ARRIVES_IN_MS);
  await renderRoute('/track/map/ord_48213', { scheme: 'dark', preset: 'forest', motion: 'reduced', settle: 3000 });
  await advanceTime(ARRIVES_IN_MS);
  expect(screen.getByText(arrivalMessage('dropoff'))).toBeTruthy();
  expect(screen.getByLabelText('Zoom in')).toBeTruthy();
});
