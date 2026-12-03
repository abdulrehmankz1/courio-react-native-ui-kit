// T2 route smoke: every route renders through the real root layout in light, dark and a non-default preset.
import { ALL_ROUTES, renderRoute, resetAppState, screen } from '@/test-utils/router';

const CORE_ROUTES = ['/', '/login', '/home', '/orders/ord_48213', '/send', '/wallet', '/profile', '/showcase'];

function selectedRoutes(): string[] {
  const env = process.env.ROUTES?.trim();
  if (!env) return CORE_ROUTES;
  if (env !== 'all') return env.split(',').map((r) => r.trim()).filter(Boolean);
  return [...ALL_ROUTES];
}

const environments = [
  { scheme: 'light', preset: 'courio' },
  { scheme: 'dark', preset: 'courio' },
  { scheme: 'dark', preset: 'ocean' },
] as const;

jest.setTimeout(60_000);

let consoleErrors: string[] = [];
beforeEach(() => {
  consoleErrors = [];
  jest.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    consoleErrors.push(args.map(String).join(' ').slice(0, 300));
  });
});
afterEach(() => {
  jest.restoreAllMocks();
  resetAppState();
});

describe.each(selectedRoutes())('%s', (url) => {
  it.each(environments)('renders in $scheme / $preset without errors', async (env) => {
    const result = await renderRoute(url, env);
    expect(result.toJSON()).not.toBeNull();
    expect(screen.queryByText(/Unmatched Route|This screen doesn't exist/i)).not.toBeOnTheScreen();
    expect(consoleErrors).toEqual([]);
  });
});
