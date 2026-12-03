import { AccessibilityInfo } from 'react-native';

import { rideRequest } from '@/services/fixtures/rider';
import { usePreferencesStore } from '@/store';
import { act, fireEvent, resetAppState, screen } from '@/test-utils';
import { renderScreen } from '@/test-utils/router';

import { RiderNavigateScreen, RiderRequestScreen } from '..';
import { useRiderJobStore } from '../store';

type Leg = { fraction: number; arrived: boolean };
const mockLeg: { value: Leg; listeners: Set<() => void> } = { value: { fraction: 0.3, arrived: false }, listeners: new Set() };
jest.mock('../hooks/use-leg-progress', () => {
  const { useSyncExternalStore } = jest.requireActual<typeof import('react')>('react');
  const subscribe = (l: () => void) => {
    mockLeg.listeners.add(l);
    return () => {
      mockLeg.listeners.delete(l);
    };
  };
  return {
    useLegProgress: () => {
      const v = useSyncExternalStore(subscribe, () => mockLeg.value);
      return { progress: { value: v.fraction, get: () => v.fraction }, fraction: v.fraction, arrived: v.arrived, arriveNow: jest.fn() };
    },
  };
});

const setLeg = async (next: Leg) => {
  await act(async () => {
    mockLeg.value = next;
    mockLeg.listeners.forEach((l) => l());
  });
};

const announceMock = AccessibilityInfo.announceForAccessibilityWithOptions as jest.Mock;
const spoken = () => announceMock.mock.calls.map((c) => c[0] as string);

beforeEach(() => {
  mockLeg.value = { fraction: 0.3, arrived: false };
  announceMock.mockClear();
  jest.useFakeTimers();
  useRiderJobStore.setState({ request: rideRequest, offer: rideRequest, stage: 'toPickup' });
});
afterEach(() => {
  resetAppState();
  useRiderJobStore.getState().reset();
  jest.useRealTimers();
});

describe('RiderRequestScreen accept', () => {
  test('screen reader on: one Accept request button', async () => {
    usePreferencesStore.setState({ screenReaderMode: 'on' });
    await renderScreen(<RiderRequestScreen />);
    const accept = await screen.findByRole('button', { name: 'Accept request' });
    expect(accept.props.accessibilityHint).toMatch(/^Accepts the .+ trip$/);
    expect(screen.queryByText('Swipe to accept')).toBeNull();
  });

  test('screen reader off: the swipe track', async () => {
    usePreferencesStore.setState({ screenReaderMode: 'off' });
    await renderScreen(<RiderRequestScreen />);
    expect(await screen.findByRole('button', { name: 'Swipe to accept' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Accept request' })).toBeNull();
  });
});

describe('RiderNavigateScreen announcements', () => {
  test('screen reader on: map summary, turn changes, milestones and arrival are spoken', async () => {
    usePreferencesStore.setState({ screenReaderMode: 'on' });
    await renderScreen(<RiderNavigateScreen />);
    expect(await screen.findByText('Heading to pickup')).toBeTruthy();
    await fireEvent(screen.getByTestId('live-route-map'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 800 } } });
    expect(screen.getByTestId('live-route-map-summary').props.accessibilityLabel).toMatch(/to pickup at /);
    await setLeg({ fraction: 0.97, arrived: false });
    expect(spoken().some((m) => /^Pickup .+ away$/.test(m))).toBe(true);
    await setLeg({ fraction: 1, arrived: true });
    expect(spoken()).toContain(`Arrived at pickup, ${rideRequest.pickup.line1}`);
  });

  test('screen reader off: nothing is spoken', async () => {
    usePreferencesStore.setState({ screenReaderMode: 'off' });
    await renderScreen(<RiderNavigateScreen />);
    expect(await screen.findByText('Heading to pickup')).toBeTruthy();
    await setLeg({ fraction: 0.97, arrived: false });
    await setLeg({ fraction: 1, arrived: true });
    expect(spoken().filter((m) => /^(Pickup|Arrived)/.test(m))).toEqual([]);
  });
});
