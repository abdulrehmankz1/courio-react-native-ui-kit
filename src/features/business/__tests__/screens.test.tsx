import type { ReactElement } from 'react';

import { BulkUploadScreen, BusinessDashboardScreen, InvoicesScreen, TeamScreen } from '@/features/business';
import { act, fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';

jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  router: { canGoBack: () => false, push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

const SCREENS: [string, () => ReactElement, string][] = [
  ['BusinessDashboardScreen', () => <BusinessDashboardScreen />, 'Shipments this week'],
  ['BulkUploadScreen', () => <BulkUploadScreen />, 'Choose a CSV or Excel file'],
  ['TeamScreen', () => <TeamScreen />, 'Priyanka Venkataraman-Shaw'],
  ['InvoicesScreen', () => <InvoicesScreen />, 'November 2026'],
];

describe.each([
  ['light', 'courio'],
  ['dark', 'forest'],
] as const)('%s / %s', (scheme, preset) => {
  test.each(SCREENS)('%s renders', async (_name, build, text) => {
    await renderWithProviders(build(), { scheme, preset });
    expect((await screen.findAllByText(text, { exact: false }, { timeout: 4000 })).length).toBeGreaterThan(0);
  });
});

test('bulk upload validates a picked file and enables submit', async () => {
  await renderWithProviders(<BulkUploadScreen />);
  await fireEvent.press(screen.getByLabelText(/Choose a CSV or Excel file/));
  expect(await screen.findByText('december-wholesale-batch.csv')).toBeTruthy();
  await act(async () => {
    await jest.advanceTimersByTimeAsync(2500);
  });
  expect(screen.getByText(/rows checked/)).toBeTruthy();
  expect(screen.getByText('Send 182 shipments')).toBeTruthy();
});
