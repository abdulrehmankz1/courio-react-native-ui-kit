import { renderRoute, resetAppState, screen } from '@/test-utils/router';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

const ROUTES: [string, string][] = [
  ['/profile', 'Profile'],
  ['/profile/edit', 'Edit profile'],
  ['/help', 'Help center'],
  ['/referral', 'Invite friends'],
  ['/about', 'About'],
  ['/feedback', 'Send feedback'],
  ['/achievements', 'Achievements'],
  ['/whats-new', 'What’s new'],
  ['/offline', 'offline'],
  ['/this-route-does-not-exist', 'wrong turn'],
];

describe.each([
  ['light', 'courio'],
  ['dark', 'forest'],
] as const)('%s / %s', (scheme, preset) => {
  test.each(ROUTES)('renders %s', async (url, text) => {
    await renderRoute(url, { scheme, preset });
    expect(screen.getAllByText(text, { exact: false }).length).toBeGreaterThan(0);
  });
});
