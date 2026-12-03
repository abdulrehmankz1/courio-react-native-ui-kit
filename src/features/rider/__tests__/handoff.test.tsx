import { formatTimer } from '@/services';
import { rideRequest } from '@/services/fixtures/rider';
import { useHandoffStore } from '@/store';
import { act, fireEvent, renderHook, resetAppState, screen } from '@/test-utils';
import { renderScreen } from '@/test-utils/router';

import { RiderNavigateScreen } from '..';
import { onArrivedNotify } from '../handoff-events';
import { useHandoff } from '../hooks/use-handoff';
import { handoffCopy } from '../logic';
import { useRiderJobStore } from '../store';

const mockLeg = { fraction: 1, arrived: true };
jest.mock('../hooks/use-leg-progress', () => ({
  useLegProgress: () => ({ progress: { value: 1 }, fraction: mockLeg.fraction, arrived: mockLeg.arrived, arriveNow: jest.fn() }),
}));

beforeEach(() => {
  jest.useFakeTimers();
  useRiderJobStore.getState().accept(rideRequest);
});
afterEach(() => {
  resetAppState();
  useRiderJobStore.getState().reset();
  useHandoffStore.getState().reset();
  jest.useRealTimers();
});

describe('handoff copy', () => {
  test('describes each phase', () => {
    expect(handoffCopy('coming', 0).title).toBe('Customer is on the way out');
    expect(handoffCopy('needsTime', 4).title).toBe('Customer needs 4 more min');
    expect(handoffCopy('arrived', 0).tone).toBe('info');
    expect(formatTimer(75)).toBe('01:15');
  });
});

describe('useHandoff', () => {
  test('idle until the rider notifies, then tracks the customer response', async () => {
    const { result } = await renderHook(() => useHandoff(rideRequest.id, 'pickup'));
    expect(result.current.phase).toBe('idle');
    await act(async () => {
      result.current.notify();
    });
    expect(result.current.phase).toBe('arrived');
    expect(useHandoffStore.getState()).toMatchObject({ orderId: rideRequest.id, stage: 'pickup' });
    await act(async () => {
      result.current.simulateComing();
    });
    expect(result.current.phase).toBe('coming');
  });

  test('needsTime counts down and a long silence suggests calling', async () => {
    const { result } = await renderHook(() => useHandoff(rideRequest.id, 'dropoff'));
    await act(async () => {
      result.current.notify();
    });
    expect(result.current.suggestCall).toBe(false);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(95_000);
    });
    expect(result.current.suggestCall).toBe(true);
    expect(result.current.waited).toBeGreaterThanOrEqual(90);
    await act(async () => {
      result.current.simulateNeedsTime(2);
    });
    expect(result.current.phase).toBe('needsTime');
    expect(result.current.suggestCall).toBe(false);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(31_000);
    });
    expect(result.current.remaining).toBeLessThanOrEqual(90);
    expect(result.current.remaining).toBeGreaterThan(80);
  });

  test('ignores a handoff that belongs to another stage or order', async () => {
    onArrivedNotify('ord_other', 'pickup');
    const { result } = await renderHook(() => useHandoff(rideRequest.id, 'pickup'));
    expect(result.current.phase).toBe('idle');
  });

  test('notifying the drop-off after a completed pickup starts a fresh handoff', () => {
    onArrivedNotify(rideRequest.id, 'pickup');
    useHandoffStore.getState().complete();
    onArrivedNotify(rideRequest.id, 'dropoff');
    expect(useHandoffStore.getState()).toMatchObject({ stage: 'dropoff', phase: 'arrived' });
  });

  test('pickup notify still works after the customer screen marked the drop-off arrived', async () => {
    useHandoffStore.getState().courierArrived(rideRequest.id, 'dropoff');
    const { result } = await renderHook(() => useHandoff(rideRequest.id, 'pickup'));
    expect(result.current.phase).toBe('idle');
    await act(async () => {
      result.current.notify();
    });
    expect(useHandoffStore.getState()).toMatchObject({ orderId: rideRequest.id, stage: 'pickup', phase: 'arrived' });
    expect(result.current.phase).toBe('arrived');
  });
});

describe('navigate arrival flow', () => {
  test('notify customer moves the panel into the waiting state and shows the response', async () => {
    await renderScreen(<RiderNavigateScreen />);
    await fireEvent.press(await screen.findByLabelText('Notify customer'));
    expect((await screen.findAllByText(/Customer notified/)).length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByLabelText('Customer is coming'));
    expect((await screen.findAllByText('Customer is on the way out')).length).toBeGreaterThan(0);
  });

  test('a needs-time response shows the amber countdown', async () => {
    await renderScreen(<RiderNavigateScreen />);
    await fireEvent.press(await screen.findByLabelText('Notify customer'));
    await fireEvent.press(await screen.findByLabelText('Needs 3 min'));
    expect((await screen.findAllByText('Customer needs 3 more min')).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/left$/).length).toBeGreaterThan(0);
  });
});
