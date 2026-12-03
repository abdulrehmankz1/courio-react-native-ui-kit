import { useOnboardingStore } from '@/store';
import { advanceTime, renderRoute, resetAppState, screen } from '@/test-utils/router';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

const ROUTES: [string, string][] = [
  ['/language', 'Choose your language'],
  ['/intro', 'Door to door, in a few taps'],
  ['/location', 'Deliveries start where you are'],
  ['/enable-notifications', 'Know the moment it moves'],
];

describe.each([
  ['light', 'courio'],
  ['dark', 'ocean'],
] as const)('%s / %s', (scheme, preset) => {
  test.each(ROUTES)('renders %s', async (url, text) => {
    await renderRoute(url, { scheme, preset });
    expect(screen.getAllByText(text, { exact: false }).length).toBeGreaterThan(0);
  });
});

test('splash routes a first-time user to language selection', async () => {
  await renderRoute('/', { motion: 'reduced' });
  await advanceTime(4000);
  expect(screen.getAllByText('Choose your language').length).toBeGreaterThan(0);
});

test('splash sends an onboarded guest to welcome', async () => {
  useOnboardingStore.setState({ hasOnboarded: true });
  await renderRoute('/', { scheme: 'dark' });
  await advanceTime(4000);
  expect(screen.getByText('Create an account')).toBeTruthy();
});
