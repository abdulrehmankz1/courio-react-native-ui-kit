import { useSharedValue } from 'react-native-reanimated';

import { fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';

import { LiveMap, type LiveMapProps } from '../LiveMap';
import { journeyBounds, ORIGIN } from '../map-geometry';
import { nextMapMode, type MapMode, type MapModeEvent } from '../map-mode';

describe('nextMapMode', () => {
  test.each<[MapMode, MapModeEvent, MapMode]>([
    ['follow', 'overview', 'overview'],
    ['overview', 'follow', 'follow'],
    ['follow', 'gesture', 'free'],
    ['overview', 'gesture', 'free'],
    ['free', 'gesture', 'free'],
    ['free', 'follow', 'follow'],
    ['free', 'overview', 'overview'],
    ['overview', 'focus', 'free'],
    ['follow', 'toggle', 'overview'],
    ['overview', 'toggle', 'follow'],
    ['free', 'toggle', 'follow'],
  ])('%s + %s -> %s', (mode, event, next) => {
    expect(nextMapMode(mode, event)).toBe(next);
  });
});

describe('journeyBounds', () => {
  test('includes the rider origin only when there is one', () => {
    expect(journeyBounds(true).minX).toBe(ORIGIN.x);
    expect(journeyBounds(false).minX).toBeGreaterThan(ORIGIN.x);
  });
});

function Harness(props: Omit<LiveMapProps, 'progress'>) {
  const progress = useSharedValue(0.62);
  return <LiveMap progress={progress} {...props} />;
}

const BASE: Omit<LiveMapProps, 'progress'> = {
  pickupLabel: '72 Greene St, SoHo',
  dropLabel: '214 Bedford Ave, Williamsburg',
  origin: { title: 'Left Nova Hub', caption: '9:59 AM' },
  courier: { name: 'Marco Rinaldi', vehicle: 'Electric scooter · NY 4471-EB', detail: '~22 km/h · 8 min away' },
  distance: { covered: '3.8 km', left: '2.3 km' },
};

describe.each([
  ['light', 'courio'],
  ['dark', 'ocean'],
  ['dark', 'mono'],
  ['light', 'forest'],
] as const)('LiveMap %s / %s', (scheme, preset) => {
  afterEach(resetAppState);

  test('labels every marker and switches between full route and follow', async () => {
    await renderWithProviders(<Harness {...BASE} />, { scheme, preset });
    await fireEvent(screen.getByTestId('live-map'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 402, height: 600 } } });
    expect(screen.getByLabelText('Pickup: 72 Greene St, SoHo')).toBeTruthy();
    expect(screen.getByLabelText('Drop-off: 214 Bedford Ave, Williamsburg')).toBeTruthy();
    expect(screen.getByLabelText('Left Nova Hub, 9:59 AM')).toBeTruthy();
    expect(screen.getByLabelText('3.8 km covered, 2.3 km to go')).toBeTruthy();
    expect(screen.getByLabelText('Full route').props.accessibilityState).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByLabelText('Follow rider'));
    expect(screen.getByLabelText('Follow rider').props.accessibilityState).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByLabelText('Full route'));
    expect(screen.getByLabelText('Full route').props.accessibilityState).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByLabelText('Left Nova Hub, 9:59 AM'));
    expect(screen.getByLabelText('Recenter')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Recenter'));
    expect(screen.getByLabelText('Follow rider').props.accessibilityState).toMatchObject({ selected: true });
  });

  test('tapping the courier shows the info bubble', async () => {
    await renderWithProviders(<Harness {...BASE} />, { scheme, preset });
    await fireEvent(screen.getByTestId('live-map'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 402, height: 600 } } });
    expect(screen.queryByText('~22 km/h · 8 min away')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Marco Rinaldi, ~22 km/h · 8 min away'));
    expect(screen.getByText('~22 km/h · 8 min away')).toBeTruthy();
  });
});

test('without a courier the map opens on the full route and hides follow controls', async () => {
  await renderWithProviders(<Harness {...BASE} courier={undefined} showCourier={false} distance={undefined} />);
  await fireEvent(screen.getByTestId('live-map'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 402, height: 600 } } });
  expect(screen.queryByLabelText('Follow rider')).toBeNull();
  expect(screen.getByLabelText('Pickup: 72 Greene St, SoHo')).toBeTruthy();
});
