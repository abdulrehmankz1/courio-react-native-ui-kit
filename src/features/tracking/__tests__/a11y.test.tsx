import { AccessibilityInfo } from 'react-native';

import { useHandoffStore, usePreferencesStore } from '@/store';
import { screen } from '@/test-utils';
import { advanceTime, renderRoute, resetAppState } from '@/test-utils/router';

import { resetTrips, seedTrip } from '../hooks/use-live-progress';

jest.setTimeout(30_000);

const announceMock = AccessibilityInfo.announceForAccessibilityWithOptions as jest.Mock;
const spoken = () => announceMock.mock.calls.map((c) => c[0] as string);
// Late in the demo trip so the remaining distance crosses milestones within a few seconds.
const ARRIVES_IN_MS = 20_000;

beforeEach(() => {
  jest.useFakeTimers();
  announceMock.mockClear();
  useHandoffStore.getState().reset();
  resetTrips();
});
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

test('screen reader on: map summary, approach milestones and the arrival handoff are spoken', async () => {
  usePreferencesStore.setState({ screenReaderMode: 'on' });
  seedTrip('ord_48213', ARRIVES_IN_MS);
  await renderRoute('/track/ord_48213', { motion: 'reduced' });
  expect(screen.getByTestId('live-map-summary').props.accessibilityLabel).toMatch(/^Map\. .+ away, .+ of the drop-off/);
  // Reduced motion snapshots the trip every 4 s.
  for (let i = 0; i < 5; i++) await advanceTime(4000);
  expect(spoken()).toEqual(expect.arrayContaining(['Marco Rinaldi 250 metres away', 'Your courier is here']));
  expect(screen.getByTestId('live-map-summary').props.accessibilityLabel).toBe('Map. Marco Rinaldi has arrived at the drop-off.');
});

test('screen reader off: no summary and no spoken updates', async () => {
  usePreferencesStore.setState({ screenReaderMode: 'off' });
  seedTrip('ord_48213', ARRIVES_IN_MS);
  await renderRoute('/track/ord_48213', { motion: 'reduced' });
  expect(screen.queryByTestId('live-map-summary')).toBeNull();
  for (let i = 0; i < 5; i++) await advanceTime(4000);
  expect(spoken().filter((m) => / away$/.test(m) || m === 'Your courier is here')).toEqual([]);
});
