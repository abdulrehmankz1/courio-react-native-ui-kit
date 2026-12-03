import * as Sharing from 'expo-sharing';
import { router } from 'expo-router';
import { useSharedValue } from 'react-native-reanimated';

import { courierById } from '@/services/fixtures/couriers';
import { act, fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';

import { CourierSheet, type CourierSheetTrip } from '../CourierSheet';
import { LiveMap, type LiveMapProps } from '../LiveMap';

jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  router: { canGoBack: () => false, push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

jest.mock('expo-linking', () => ({ createURL: (path: string) => `courio:/${path}` }));

const marco = courierById('cur_marco')!;
const TRIP: CourierSheetTrip = { orderId: 'ord_48213', code: 'CR-48213', eta: '8 min', destination: '214 Bedford Ave, Williamsburg', distanceLeft: '2.3 km left', progress: 0.62 };
const push = jest.mocked(router.push);

afterEach(() => {
  jest.clearAllMocks();
  resetAppState();
});

describe.each([
  ['light', 'courio'],
  ['dark', 'mono'],
] as const)('CourierSheet %s / %s', (scheme, preset) => {
  test('shows identity, vehicle, ETA, languages and safety badges from fixture data', async () => {
    await renderWithProviders(<CourierSheet visible onClose={jest.fn()} courier={marco} trip={TRIP} />, { scheme, preset });
    expect(screen.getByText('Marco Rinaldi')).toBeTruthy();
    expect(screen.getAllByText('Verified').length).toBeGreaterThan(0);
    expect(screen.getByText('4.92 · 2,318 trips')).toBeTruthy();
    expect(screen.getByLabelText('Vehicle: Electric scooter')).toBeTruthy();
    expect(screen.getByLabelText('Model: NIU MQi GT · Red')).toBeTruthy();
    expect(screen.getByLabelText('Plate: NY 4471-EB')).toBeTruthy();
    expect(screen.getByText('8 min · 2.3 km left')).toBeTruthy();
    expect(screen.getByLabelText('Languages: English, Italian')).toBeTruthy();
    expect(screen.getByLabelText(/^Member since: /)).toBeTruthy();
    expect(screen.getByText('Masked number')).toBeTruthy();
    expect(screen.getByText('ID verified')).toBeTruthy();
  });
});

test('actions close the sheet and route to call, chat and the full profile', async () => {
  const onClose = jest.fn();
  await renderWithProviders(<CourierSheet visible onClose={onClose} courier={marco} trip={TRIP} />);
  await fireEvent.press(screen.getByLabelText('Call Marco Rinaldi'));
  expect(push).toHaveBeenLastCalledWith({ pathname: '/call/[id]', params: { id: 'ord_48213' } });
  await fireEvent.press(screen.getByLabelText('Message Marco Rinaldi'));
  expect(push).toHaveBeenLastCalledWith({ pathname: '/chat/[id]', params: { id: 'ord_48213' } });
  await fireEvent.press(screen.getByText('Full profile'));
  expect(push).toHaveBeenLastCalledWith({ pathname: '/courier/[id]', params: { id: 'cur_marco', order: 'ord_48213' } });
  expect(onClose).toHaveBeenCalledTimes(3);
});

test('share trip hands the trip card to the share flow', async () => {
  jest.mocked(Sharing.isAvailableAsync).mockResolvedValue(false);
  await renderWithProviders(<CourierSheet visible onClose={jest.fn()} courier={marco} trip={TRIP} />);
  await act(async () => {
    fireEvent.press(screen.getByText('Share trip'));
  });
  expect(Sharing.isAvailableAsync).toHaveBeenCalled();
});

function Harness(props: Pick<LiveMapProps, 'details'>) {
  const progress = useSharedValue(0.62);
  return <LiveMap progress={progress} pickupLabel="72 Greene St, SoHo" dropLabel="214 Bedford Ave, Williamsburg" courier={{ name: marco.name, vehicle: 'Electric scooter', detail: '8 min away' }} {...props} />;
}

test('tapping the vehicle marker opens rider details and closing keeps the follow camera', async () => {
  await renderWithProviders(<Harness details={{ courier: marco, trip: TRIP }} />);
  await fireEvent(screen.getByTestId('live-map'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 402, height: 600 } } });
  await fireEvent.press(screen.getByLabelText('Follow rider'));
  expect(screen.queryByText('Masked number')).toBeNull();
  const marker = screen.getByLabelText('Rider details, Marco Rinaldi');
  expect(marker.props.accessibilityRole).toBe('button');
  await fireEvent.press(marker);
  expect(screen.getByText('Masked number')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Call Marco Rinaldi'));
  expect(push).toHaveBeenLastCalledWith({ pathname: '/call/[id]', params: { id: 'ord_48213' } });
  expect(screen.getByLabelText('Follow rider').props.accessibilityState).toMatchObject({ selected: true });
  expect(screen.getByLabelText('Drop-off: 214 Bedford Ave, Williamsburg')).toBeTruthy();
  expect(screen.getAllByLabelText('Rider details, Marco Rinaldi').some((n) => n.props.accessibilityRole === 'button')).toBe(true);
});
