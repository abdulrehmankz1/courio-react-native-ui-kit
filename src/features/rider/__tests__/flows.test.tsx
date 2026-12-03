import * as Haptics from 'expo-haptics';

import { CountdownRing } from '@/components';
import { rideRequest } from '@/services/fixtures/rider';
import { act, fireEvent, renderHook, renderWithProviders, resetAppState, screen } from '@/test-utils';
import { renderScreen } from '@/test-utils/router';

import { useRiderStore, useRoleStore } from '@/store';

import { RiderDocumentsScreen, RiderPickupScreen, RiderShiftsScreen } from '..';
import { useIncomingRequest } from '../hooks/use-incoming-request';
import { useDocumentUploads } from '../hooks/use-document-uploads';
import { usePickupForm } from '../hooks/use-pickup-form';
import { useRiderJobStore } from '../store';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  useRiderJobStore.getState().reset();
  useRiderStore.getState().reset();
  jest.useRealTimers();
});

describe('job store', () => {
  test('accepting an offer starts the pickup leg and clears the offer', () => {
    useRiderJobStore.getState().receiveOffer(rideRequest);
    useRiderJobStore.getState().accept(rideRequest);
    const s = useRiderJobStore.getState();
    expect(s.offer).toBeUndefined();
    expect(s.request?.id).toBe(rideRequest.id);
    expect(s.stage).toBe('toPickup');
  });

  test('completing a delivery banks the fare plus tip and clears the job', () => {
    useRiderJobStore.getState().accept(rideRequest);
    useRiderJobStore.getState().pickedUp();
    expect(useRiderJobStore.getState().stage).toBe('toDrop');
    const earned = useRiderJobStore.getState().complete();
    expect(earned).toBeCloseTo(rideRequest.fare.amount + 3, 5);
    expect(useRiderJobStore.getState()).toMatchObject({ request: undefined, stage: 'toPickup', proof: undefined });
    expect(useRiderStore.getState().trips).toEqual([expect.objectContaining({ requestId: rideRequest.id, earned })]);
  });
});

describe('useIncomingRequest', () => {
  test('an offer arrives after going online and is dropped when going offline', async () => {
    useRoleStore.setState({ riderOnline: true });
    const { result } = await renderHook(() => useIncomingRequest());
    expect(result.current).toBeUndefined();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(6500);
    });
    expect(result.current?.id).toBe(rideRequest.id);
    await act(async () => {
      useRoleStore.setState({ riderOnline: false });
    });
    expect(result.current).toBeUndefined();
  });

  test('no offer is made while offline', async () => {
    useRoleStore.setState({ riderOnline: false });
    const { result } = await renderHook(() => useIncomingRequest());
    await act(async () => {
      await jest.advanceTimersByTimeAsync(8000);
    });
    expect(result.current).toBeUndefined();
  });
});

describe('usePickupForm', () => {
  test('advances scan, checklist and PIN steps and validates the PIN', async () => {
    const { result } = await renderHook(() => usePickupForm(2));
    expect(result.current.step).toBe(0);
    await act(() => result.current.scan());
    expect(result.current.step).toBe(1);
    await act(async () => {
      result.current.toggle(0, true);
      result.current.toggle(1, true);
    });
    expect(result.current.step).toBe(2);
    await act(() => result.current.setPin('48a2x7999'));
    expect(result.current.pin).toBe('4827');
    expect(result.current.ready).toBe(true);
    let ok = true;
    await act(async () => {
      ok = result.current.submit();
    });
    expect(ok).toBe(false);
    expect(result.current.error).toMatch(/doesn't match/);
    await act(() => result.current.setPin('4821'));
    expect(result.current.error).toBeUndefined();
    await act(async () => {
      ok = result.current.submit();
    });
    expect(ok).toBe(true);
  });
});

describe('useDocumentUploads', () => {
  const docs = [{ id: 'a', kind: 'insurance', title: 'Insurance', description: '', status: 'missing' }] as const;

  test('an upload progresses to in_review and reports completion', async () => {
    const done = jest.fn();
    const { result } = await renderHook(() => useDocumentUploads(docs, done));
    await act(() => result.current.start('a'));
    expect(result.current.docs[0].status).toBe('uploading');
    await act(async () => {
      jest.advanceTimersByTime(4000);
    });
    expect(result.current.docs[0]).toMatchObject({ status: 'in_review', progress: 1 });
    expect(done).toHaveBeenCalledTimes(1);
    expect(done).toHaveBeenCalledWith(expect.objectContaining({ id: 'a', status: 'in_review' }));
  });

  test('cancel returns the document to missing', async () => {
    const { result } = await renderHook(() => useDocumentUploads(docs));
    await act(() => result.current.start('a'));
    await act(() => result.current.cancel('a'));
    expect(result.current.docs[0]).toMatchObject({ status: 'missing', progress: 0 });
  });
});

describe('CountdownRing', () => {
  test('buzzes once per urgent second, not on every tick', async () => {
    const notify = jest.mocked(Haptics.notificationAsync);
    notify.mockClear();
    await renderWithProviders(<CountdownRing seconds={8} />);
    await act(async () => {
      jest.advanceTimersByTime(9000);
    });
    const warnings = notify.mock.calls.filter(([type]) => type === Haptics.NotificationFeedbackType.Warning);
    expect(warnings).toHaveLength(5);
  });
});

describe('screens', () => {
  test('pickup keeps the confirm button disabled until the form is complete', async () => {
    useRiderJobStore.getState().accept(rideRequest);
    await renderScreen(<RiderPickupScreen />);
    expect(screen.getByLabelText('Confirm pickup').props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(screen.getByLabelText('Scan parcel QR code'));
    expect(await screen.findByText(/matched/)).toBeTruthy();
  });

  test('documents list shows an upload action for missing and rejected files', async () => {
    await renderScreen(<RiderDocumentsScreen />);
    await screen.findByText('Insurance certificate', {}, { timeout: 4000 });
    expect(await screen.findByText('Upload document', {}, { timeout: 4000 })).toBeTruthy();
    expect(screen.getByText('Retake and upload')).toBeTruthy();
    expect(screen.getByLabelText('2 documents to go')).toBeTruthy();
  });

  test('selecting a shift enables booking', async () => {
    jest.setSystemTime(new Date(2026, 11, 2, 10, 30));
    await renderScreen(<RiderShiftsScreen />);
    const slot = await screen.findByLabelText(/6 PM – 10 PM, Williamsburg/, {}, { timeout: 4000 });
    expect(screen.getByLabelText('Select shifts to book').props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(slot);
    expect(screen.getByLabelText(/Book 1 shift/)).toBeTruthy();
  });
});
