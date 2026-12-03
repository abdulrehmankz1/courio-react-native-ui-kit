import { act, fireEvent, renderRouter, screen, type RenderRouterOptions } from 'expo-router/testing-library';
import fs from 'node:fs';
import path from 'node:path';
import type { ReactElement, ReactNode } from 'react';

import { useAuthStore, useOnboardingStore } from '@/store';

import { applyEnvironment, TestProviders, type TestEnvironment } from './providers';

export const APP_DIR = COURIO_APP_DIR;

// Every navigable URL from the src/app tree (built by scripts/routes.mjs in jest.config.js).
export const ALL_ROUTES: readonly string[] = COURIO_ROUTES;

const routeFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? routeFiles(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));

// Imports the whole route tree once per test file, so a cold module load is not billed to the first test's 5 s budget.
beforeAll(() => {
  routeFiles(APP_DIR).forEach((file) => jest.requireActual(file));
}, 60_000);

// 'member' signs in an onboarded user so the route guard opens app screens; 'guest' keeps the stores as they are.
export type RouteSession = 'member' | 'guest';

export type RenderRouteOptions = TestEnvironment & Omit<RenderRouterOptions, 'initialUrl'> & { settle?: number; session?: RouteSession };

function applySession(session: RouteSession) {
  if (session === 'guest') return;
  useOnboardingStore.setState({ hasOnboarded: true });
  if (useAuthStore.getState().status === 'signedOut') useAuthStore.setState({ status: 'signedIn', userId: 'usr_leila' });
}

export async function advanceTime(ms: number) {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
}

// Renders the real app at `url` and advances past fixture latency; `/` defaults to 'guest' as the splash routes itself.
export async function renderRoute(url: string, { scheme, preset, motion, textSize, metrics, settle = 1500, session, ...options }: RenderRouteOptions = {}) {
  applyEnvironment({ scheme, preset, motion, textSize, metrics });
  applySession(session ?? (url.split('?')[0] === '/' ? 'guest' : 'member'));
  const result = await renderRouter(APP_DIR, { ...options, initialUrl: url });
  await advanceTime(settle);
  return result;
}

// Renders a single element as the only route (with providers), for components that need the router, e.g. Screen headers.
export async function renderScreen(ui: ReactElement, { scheme = 'light', preset, motion, textSize, metrics, settle = 0, ...options }: RenderRouteOptions = {}) {
  applyEnvironment({ scheme, preset, motion, textSize, metrics });
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <TestProviders scheme={scheme} metrics={metrics}>
      {children}
    </TestProviders>
  );
  const result = await renderRouter({ index: () => ui }, { ...options, initialUrl: '/', wrapper: Wrapper });
  if (settle) await advanceTime(settle);
  return result;
}

export { fireEvent, screen };
export { resetAppState } from './providers';
