import type { ReactElement } from 'react';

import { rideRequest } from '@/services/fixtures/rider';
import { resetAppState, screen } from '@/test-utils';
import { renderScreen } from '@/test-utils/router';

import {
  RiderDocumentsScreen,
  RiderEarningsScreen,
  RiderHistoryScreen,
  RiderHomeScreen,
  RiderNavigateScreen,
  RiderOnboardingScreen,
  RiderPayoutScreen,
  RiderPickupScreen,
  RiderProfileScreen,
  RiderRequestScreen,
  RiderShiftsScreen,
  RiderVehicleScreen,
  RiderZonesScreen,
} from '..';
import { useRiderJobStore } from '../store';

const mockLeg = { fraction: 0.3, arrived: false };
jest.mock('../hooks/use-leg-progress', () => ({
  useLegProgress: () => ({ progress: { value: 0.3 }, fraction: mockLeg.fraction, arrived: mockLeg.arrived, arriveNow: jest.fn() }),
}));

beforeEach(() => {
  Object.assign(mockLeg, { fraction: 0.3, arrived: false });
  jest.useFakeTimers();
  useRiderJobStore.setState({ request: rideRequest, offer: rideRequest, stage: 'toPickup' });
});
afterEach(() => {
  resetAppState();
  useRiderJobStore.getState().reset();
  jest.useRealTimers();
});

const SCREENS: [string, () => ReactElement, string][] = [
  ['RiderHomeScreen', () => <RiderHomeScreen />, 'Today'],
  ['RiderRequestScreen', () => <RiderRequestScreen />, 'Swipe to accept'],
  ['RiderNavigateScreen', () => <RiderNavigateScreen />, 'Heading to pickup'],
  ['RiderPickupScreen', () => <RiderPickupScreen />, "Sender's 4-digit PIN"],
  ['RiderEarningsScreen', () => <RiderEarningsScreen />, 'Breakdown'],
  ['RiderOnboardingScreen', () => <RiderOnboardingScreen />, 'Deliver on your own schedule'],
  ['RiderDocumentsScreen', () => <RiderDocumentsScreen />, 'Vehicle registration'],
  ['RiderVehicleScreen', () => <RiderVehicleScreen />, 'Paperwork'],
  ['RiderHistoryScreen', () => <RiderHistoryScreen />, 'Prospect Heights'],
  ['RiderZonesScreen', () => <RiderZonesScreen />, 'Fare boost'],
  ['RiderShiftsScreen', () => <RiderShiftsScreen />, 'This week'],
  ['RiderPayoutScreen', () => <RiderPayoutScreen />, 'Available balance'],
  ['RiderProfileScreen', () => <RiderProfileScreen />, 'What customers say'],
];

describe.each([
  ['light', 'courio'],
  ['dark', 'ocean'],
] as const)('%s / %s', (scheme, preset) => {
  test.each(SCREENS)('%s renders', async (_name, build, text) => {
    await renderScreen(build(), { scheme, preset });
    expect((await screen.findAllByText(text, { exact: false }, { timeout: 4000 })).length).toBeGreaterThan(0);
  });
});

test('navigate shows the en-route panel before arrival', async () => {
  await renderScreen(<RiderNavigateScreen />);
  expect(await screen.findByText('Heading to pickup')).toBeTruthy();
  expect(screen.queryByLabelText('Notify customer')).toBeNull();
});

test('navigate swaps to the arrival panel once the rider has arrived', async () => {
  Object.assign(mockLeg, { fraction: 1, arrived: true });
  await renderScreen(<RiderNavigateScreen />);
  expect(await screen.findByText("You've arrived")).toBeTruthy();
  expect(screen.getByLabelText('Notify customer')).toBeTruthy();
  expect(screen.getByLabelText('Confirm pickup')).toBeTruthy();
});

test('navigate seeds the demo job when opened directly', async () => {
  useRiderJobStore.setState({ request: undefined });
  await renderScreen(<RiderNavigateScreen />);
  expect(await screen.findByText('Heading to pickup', {}, { timeout: 4000 })).toBeTruthy();
  expect(useRiderJobStore.getState().request?.id).toBe(rideRequest.id);
});

test('pickup seeds the demo job when opened directly', async () => {
  useRiderJobStore.setState({ request: undefined });
  await renderScreen(<RiderPickupScreen />);
  expect(await screen.findByText("Sender's 4-digit PIN", {}, { timeout: 4000 })).toBeTruthy();
});
