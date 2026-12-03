import { renderRoute, resetAppState, screen } from '@/test-utils/router';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

const ROUTES: [string, string][] = [
  ['/system/update', 'A newer Courio is ready'],
  ['/system/maintenance', 'We’ll be right back'],
  ['/system/session-expired', 'Your session has ended'],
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
