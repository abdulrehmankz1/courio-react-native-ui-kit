import { router } from 'expo-router';

import { useAuthStore, useOnboardingStore } from '@/store';
import { advanceTime, renderRoute, resetAppState, screen } from '@/test-utils/router';

jest.setTimeout(30_000);

let warnings: string[] = [];
beforeEach(() => {
  jest.useFakeTimers();
  warnings = [];
  jest.spyOn(console, 'warn').mockImplementation((...args: unknown[]) => {
    warnings.push(args.map(String).join(' '));
  });
});
afterEach(() => {
  jest.restoreAllMocks();
  resetAppState();
  jest.useRealTimers();
});

type App = Awaited<ReturnType<typeof renderRoute>>;
const rootRoutes = (app: App) => (app.getRouterState()?.routes[0]?.state?.routes ?? []).map((r) => r.name);

describe('root stack anchor', () => {
  test.each(['/call/ord_48213', '/delivered/ord_48213'])('%s opens over the tabs without the first-screen modal warning', async (url) => {
    const app = await renderRoute(url);
    expect(rootRoutes(app)[0]).toBe('(tabs)');
    expect(router.canGoBack()).toBe(true);
    expect(warnings.filter((w) => w.includes('first screen in its native stack'))).toEqual([]);
  });

  test('launch at / still routes a first-time user to onboarding', async () => {
    const app = await renderRoute('/', { motion: 'reduced' });
    await advanceTime(4000);
    expect(app.getPathname()).toBe('/language');
    expect(rootRoutes(app)).toEqual(['(onboarding)']);
    expect(screen.getAllByText('Choose your language').length).toBeGreaterThan(0);
  });

  test('launch at / sends a signed-in user home', async () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    useAuthStore.setState({ status: 'signedIn', userId: 'usr_leila' });
    const app = await renderRoute('/', { motion: 'reduced' });
    await advanceTime(4000);
    expect(app.getPathname()).toBe('/home');
    expect(router.canGoBack()).toBe(false);
  });
});
