import type { AuthStatus } from '@/store';

export type LaunchRoute = '/language' | '/welcome' | '/home' | '/lock';

export type LaunchState = { hasOnboarded: boolean; status: AuthStatus; pinSet: boolean };

export function resolveLaunchRoute({ hasOnboarded, status, pinSet }: LaunchState): LaunchRoute {
  if (!hasOnboarded) return '/language';
  if (status === 'signedOut') return '/welcome';
  if (status === 'locked' || pinSet) return '/lock';
  return '/home';
}
