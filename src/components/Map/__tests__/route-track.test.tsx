import { useSharedValue } from 'react-native-reanimated';

import { LiveRouteMap } from '@/components';
import { act, fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';

import { InteractiveMap, RouteTrack, type RouteTrackProps } from '..';

const CONTENT = { width: 390, height: 600 };
const POINTS = [
  { x: 100, y: 500 },
  { x: 100, y: 200 },
  { x: 300, y: 200 },
];

afterEach(resetAppState);

function Harness(props: Omit<RouteTrackProps, 'points' | 'progress'>) {
  const progress = useSharedValue(0.4);
  return (
    <InteractiveMap content={CONTENT} testID="map" style={{ width: 390, height: 700 }}>
      <RouteTrack points={POINTS} progress={progress} {...props} />
    </InteractiveMap>
  );
}

async function measure(id: string) {
  await act(async () => {
    fireEvent(screen.getByTestId(id), 'layout', { nativeEvent: { layout: { width: 402, height: 874, x: 0, y: 0 } } });
  });
}

describe.each([
  ['light', 'courio'],
  ['dark', 'mono'],
] as const)('RouteTrack %s / %s', (scheme, preset) => {
  test('labels both ends, the rider and the ETA chip', async () => {
    await renderWithProviders(
      <Harness origin={{ kind: 'start', caption: '9:41 AM' }} destination={{ kind: 'drop', label: '214 Bedford Ave' }} rider={{ name: 'Marco', vehicle: 'Scooter', detail: '8 min away' }} label="6 min" />,
      { scheme, preset },
    );
    await measure('map');
    expect(screen.getByLabelText('Started here, 9:41 AM')).toBeTruthy();
    expect(screen.getByLabelText('Drop-off: 214 Bedford Ave')).toBeTruthy();
    expect(screen.getByLabelText('6 min')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Marco, 8 min away'));
    expect(screen.getByText('Scooter')).toBeTruthy();
  });
});

test('route without stops or rider renders only the line', async () => {
  await renderWithProviders(<Harness />);
  await measure('map');
  expect(screen.queryByLabelText(/Pickup|Drop-off|Courier/)).toBeNull();
});

function NavHarness() {
  const progress = useSharedValue(0.3);
  return <LiveRouteMap progress={progress} leg={{ from: 0.46, to: 0 }} origin={{ kind: 'start', caption: '9:41 AM' }} destination={{ kind: 'pickup', label: '72 Greene St' }} style={{ flex: 1 }} />;
}

test('navigation map follows the rider and draws the leg with its stops', async () => {
  await renderWithProviders(<NavHarness />, { scheme: 'dark' });
  await measure('live-route-map');
  expect(screen.getByLabelText('Pickup: 72 Greene St')).toBeTruthy();
  expect(screen.getByLabelText('Started here, 9:41 AM')).toBeTruthy();
  expect(screen.getByLabelText('You')).toBeTruthy();
  expect(screen.queryByLabelText('Re-center')).toBeNull();
  expect(screen.getByLabelText('Zoom in')).toBeTruthy();
});
