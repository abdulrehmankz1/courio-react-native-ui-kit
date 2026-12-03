import { getNextRideRequest } from '@/services';
import { nextRideRequests, rideRequest, riderDocuments, shifts } from '@/services/fixtures/rider';
import { useHandoffStore, useRiderStore } from '@/store';
import { act, fireEvent, renderHook, resetAppState, screen } from '@/test-utils';
import { renderScreen } from '@/test-utils/router';

import { RiderDropoffScreen, RiderProfileScreen, RiderVehicleScreen } from '..';
import { onArrivedNotify } from '../handoff-events';
import { useHandoff } from '../hooks/use-handoff';
import { useShiftPlanner } from '../hooks/use-shift-planner';
import { formatShare, isProofReady, legStartFraction, ratingRowLabel, secondsUntil, shiftWindow, starLabel, tripsToday, withDocumentStatus } from '../logic';
import { useRiderJobStore } from '../store';

const at = (h: number, m = 0) => new Date(2026, 11, 2, h, m).getTime();

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  useRiderJobStore.getState().reset();
  useRiderStore.getState().reset();
  useHandoffStore.getState().reset();
  jest.useRealTimers();
});

describe('drop-off leg and proof (R-05)', () => {
  test('a leg resumes from its departure time and a fresh leg starts in transit', () => {
    expect(legStartFraction(undefined, 5_000, 30_000)).toBe(0);
    expect(legStartFraction(1_000, 1_000, 30_000)).toBe(0);
    expect(legStartFraction(1_000, 16_000, 30_000)).toBe(0.5);
    expect(legStartFraction(1_000, 99_000, 30_000)).toBe(1);
  });

  test('picking up stamps a new departure and skipping marks the leg done', () => {
    jest.setSystemTime(10_000);
    useRiderJobStore.getState().accept(rideRequest);
    jest.setSystemTime(50_000);
    useRiderJobStore.getState().pickedUp();
    expect(useRiderJobStore.getState()).toMatchObject({ stage: 'toDrop', legStartedAt: 50_000 });
    useRiderJobStore.getState().skipLeg();
    expect(legStartFraction(useRiderJobStore.getState().legStartedAt, Date.now(), 30_000)).toBe(1);
  });

  test('each proof method needs its own evidence', () => {
    const none = { photo: false, pin: '', strokes: [] };
    expect(isProofReady('photo', none)).toBe(false);
    expect(isProofReady('photo', { ...none, photo: true })).toBe(true);
    expect(isProofReady('pin', { ...none, pin: '258' })).toBe(false);
    expect(isProofReady('pin', { ...none, pin: '2580' })).toBe(true);
    expect(isProofReady('signature', { ...none, strokes: ['M0 0L4 4'] })).toBe(true);
  });

  test('complete delivery stays disabled until the photo is taken, then records the proof', async () => {
    useRiderJobStore.getState().accept(rideRequest);
    useRiderJobStore.getState().pickedUp();
    await renderScreen(<RiderDropoffScreen />);
    expect(screen.getByLabelText('Complete delivery').props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(screen.getByLabelText('Take hand-over photo'));
    await fireEvent.press(screen.getByLabelText('Complete delivery'));
    expect(useRiderJobStore.getState().proof).toBe('photo');
  });
});

describe('needs-time countdown (R-06)', () => {
  test('secondsUntil counts down to the stored deadline and never below zero', () => {
    expect(secondsUntil(null, 0)).toBe(0);
    expect(secondsUntil(180_000, 5_000)).toBe(175);
    expect(secondsUntil(180_000, 200_000)).toBe(0);
  });

  test('a screen mounted later never shows more time than one mounted earlier', async () => {
    onArrivedNotify(rideRequest.orderId ?? rideRequest.id, 'pickup');
    useHandoffStore.getState().customerNeedsTime(3);
    const first = await renderHook(() => useHandoff(rideRequest.orderId, 'pickup'));
    await act(async () => {
      await jest.advanceTimersByTimeAsync(5_000);
    });
    const second = await renderHook(() => useHandoff(rideRequest.orderId, 'pickup'));
    expect(first.result.current.remaining).toBe(175);
    expect(second.result.current.remaining).toBeLessThanOrEqual(first.result.current.remaining);
    expect(second.result.current.remaining).toBeGreaterThanOrEqual(174);
  });
});

describe('vehicle and documents (R-07, R-08, R-11)', () => {
  test('local statuses override the API list and drop stale notes', () => {
    const merged = withDocumentStatus(riderDocuments, { vehicle_registration: 'in_review', insurance: 'in_review' });
    expect(merged.find((d) => d.kind === 'vehicle_registration')).toMatchObject({ status: 'in_review', note: undefined });
    expect(merged.find((d) => d.kind === 'national_id')?.status).toBe('approved');
  });

  test('vehicle screen shows the chosen van specs as pending verification', async () => {
    useRiderStore.getState().chooseVehicle('van', 'bike');
    await renderScreen(<RiderVehicleScreen />);
    expect(await screen.findByText('Cargo van', {}, { timeout: 4000 })).toBeTruthy();
    expect(screen.getByText('Pending verification')).toBeTruthy();
    expect(screen.getByText('NY 63-VAN-8')).toBeTruthy();
    expect(screen.getByText('650 kg')).toBeTruthy();
    expect(screen.queryByText('Active vehicle')).toBeNull();
  });

  test('vehicle screen reads re-uploaded documents from the shared store', async () => {
    useRiderStore.getState().setDocumentStatus('vehicle_registration', 'in_review');
    useRiderStore.getState().setDocumentStatus('insurance', 'in_review');
    await renderScreen(<RiderVehicleScreen />);
    expect((await screen.findAllByText('In review', {}, { timeout: 4000 })).length).toBe(2);
    expect(screen.queryByText('Rejected')).toBeNull();
  });
});

describe('completed trips (R-10)', () => {
  test('tripsToday sums only trips from the same calendar day', () => {
    const trips = [
      { requestId: 'a', earned: 17.85, tip: 3, at: at(9) },
      { requestId: 'b', earned: 10, tip: 3, at: at(9) - 86_400_000 },
    ];
    expect(tripsToday(trips, at(12))).toEqual({ count: 1, earned: 17.85, ids: ['a', 'b'] });
  });

  test('the next offer skips requests already delivered', async () => {
    const next = getNextRideRequest([rideRequest.id]);
    await jest.advanceTimersByTimeAsync(2_000);
    expect((await next).id).toBe(nextRideRequests[0].id);
  });

  test('completing a delivery records it for the home totals', () => {
    useRiderJobStore.getState().accept(rideRequest);
    const earned = useRiderJobStore.getState().complete();
    expect(tripsToday(useRiderStore.getState().trips, Date.now())).toMatchObject({ count: 1, earned });
  });
});

describe('ratings (R-12)', () => {
  test('visible share and label use the same text and singular star', () => {
    expect(formatShare(0.003)).toBe('<1%');
    expect(formatShare(0)).toBe('0%');
    expect(formatShare(0.88)).toBe('88%');
    expect(starLabel(1)).toBe('1 star');
    expect(ratingRowLabel(1, 0.003)).toBe('1 star, <1%');
    expect(ratingRowLabel(5, 0.88)).toBe('5 stars, 88%');
  });

  test('profile rating rows announce what they show', async () => {
    await renderScreen(<RiderProfileScreen />);
    expect(await screen.findByLabelText('1 star, <1%', {}, { timeout: 4000 })).toBeTruthy();
    expect(screen.getByLabelText('2 stars, <1%')).toBeTruthy();
  });
});

describe('shifts (R-13)', () => {
  const today = shifts.find((s) => s.id === 'sh_2');
  const booked = shifts.find((s) => s.id === 'sh_5');

  test('shiftWindow follows the clock on today and the date on other days', () => {
    if (!today) throw new Error('fixture');
    expect(shiftWindow(today, at(17, 59))).toBe('upcoming');
    expect(shiftWindow(today, at(18, 46))).toBe('live');
    expect(shiftWindow(today, at(22))).toBe('over');
    expect(shiftWindow(shifts[5], at(9))).toBe('over');
  });

  test('a started slot is not bookable and a future booked shift can be cancelled', async () => {
    if (!today || !booked) throw new Error('fixture');
    const { result } = await renderHook(() => useShiftPlanner(shifts, at(18, 46)));
    expect(result.current.stateOf(today)).toBe('closed');
    await act(() => result.current.toggle(today));
    expect(result.current.selectedCount).toBe(0);
    expect(result.current.stateOf(booked)).toBe('booked');
    expect(result.current.canCancel(booked)).toBe(true);
    await act(() => result.current.cancel(booked));
    expect(result.current.stateOf(booked)).toBe('available');
  });
});
