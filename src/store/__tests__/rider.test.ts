import AsyncStorage from '@react-native-async-storage/async-storage';

import { MAX_RIDER_TRIPS, resetSession, storeKey, useHandoffStore, useRiderStore } from '@/store';

const persisted = async () => JSON.parse((await AsyncStorage.getItem(storeKey('rider'))) ?? 'null') as { state: Record<string, unknown> } | null;

beforeEach(async () => {
  useRiderStore.getState().reset();
  useHandoffStore.getState().reset();
  await AsyncStorage.clear();
});

describe('rider store', () => {
  it('persists document statuses, the chosen vehicle and trips without actions', async () => {
    useRiderStore.getState().setDocumentStatus('insurance', 'in_review');
    useRiderStore.getState().recordTrip({ requestId: 'req_1', earned: 17.85, tip: 3, at: 1 });
    expect((await persisted())?.state).toEqual({ documents: { insurance: 'in_review' }, vehicle: null, trips: [{ requestId: 'req_1', earned: 17.85, tip: 3, at: 1 }] });
  });

  it('a new vehicle needs its own registration and insurance; going back restores the verified papers', () => {
    const s = () => useRiderStore.getState();
    s().setDocumentStatus('national_id', 'in_review');
    s().setDocumentStatus('vehicle_registration', 'in_review');
    s().chooseVehicle('van', 'bike');
    expect(s()).toMatchObject({ vehicle: 'van', documents: { national_id: 'in_review', vehicle_registration: 'missing', insurance: 'missing' } });
    s().chooseVehicle('bike', 'bike');
    expect(s().vehicle).toBeNull();
    expect(s().documents).toEqual({ national_id: 'in_review' });
  });

  it('choosing the vehicle already in use changes nothing', () => {
    useRiderStore.getState().chooseVehicle('van', 'bike');
    useRiderStore.getState().setDocumentStatus('vehicle_registration', 'in_review');
    useRiderStore.getState().chooseVehicle('van', 'bike');
    expect(useRiderStore.getState().documents.vehicle_registration).toBe('in_review');
  });

  it('records a trip once and is wiped by resetSession', async () => {
    const trip = { requestId: 'req_1', earned: 10, tip: 3, at: 5 };
    useRiderStore.getState().recordTrip(trip);
    useRiderStore.getState().recordTrip(trip);
    expect(useRiderStore.getState().trips).toHaveLength(1);
    await resetSession();
    expect(useRiderStore.getState()).toMatchObject({ trips: [], documents: {}, vehicle: null });
  });
});

describe('handoff deadline', () => {
  it('stores one absolute deadline when the customer asks for more time', () => {
    jest.spyOn(Date, 'now').mockReturnValue(1_000);
    useHandoffStore.getState().courierArrived('ord_1', 'pickup');
    expect(useHandoffStore.getState().deadline).toBeNull();
    useHandoffStore.getState().customerNeedsTime(3);
    expect(useHandoffStore.getState().deadline).toBe(1_000 + 180_000);
    jest.restoreAllMocks();
  });
});

describe('rider trip history', () => {
  it('keeps only the most recent trips', () => {
    for (let i = 0; i < MAX_RIDER_TRIPS + 25; i++) useRiderStore.getState().recordTrip({ requestId: `req_${i}`, earned: 5, tip: 0, at: i });
    const { trips } = useRiderStore.getState();
    expect(trips).toHaveLength(MAX_RIDER_TRIPS);
    expect(trips[0].requestId).toBe('req_25');
    expect(trips[trips.length - 1].requestId).toBe(`req_${MAX_RIDER_TRIPS + 24}`);
  });
});
