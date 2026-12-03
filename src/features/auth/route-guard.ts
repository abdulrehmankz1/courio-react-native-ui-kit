import { useGlobalSearchParams, usePathname, useRootNavigationState, useRouter, useSegments, type Href } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useAuthStore, useOnboardingStore, type AuthStatus } from '@/store';

export type GuardTarget = '/language' | '/welcome' | '/lock';

export type GuardState = { status: AuthStatus; hasOnboarded: boolean };

// Reachable without a session: the splash, onboarding, system notices, legal/help pages, guest tracking and the not-found page.
const PUBLIC_ROOTS = new Set(['', '(onboarding)', 'system', '+not-found', '_sitemap', 'about', 'legal', 'whats-new', 'help', 'offline']);
// Data-free routes a locked session may still show: the splash router and the system/offline notices.
const LOCKED_OPEN = new Set(['', 'system', 'offline']);
const PUBLIC_TRACK = new Set(['guest', '[id]']);
// Support chat reads the active order (code, courier, ETA), so only the help index stays public.
const PRIVATE_HELP = new Set(['support-chat']);

export const isPublicRoute = (segments: readonly string[]) =>
  (PUBLIC_ROOTS.has(segments[0] ?? '') && !(segments[0] === 'help' && PRIVATE_HELP.has(segments[1] ?? ''))) || (segments[0] === 'track' && PUBLIC_TRACK.has(segments[1] ?? '')) || segments[0] === 'scan';

export function withQuery(pathname: string, params: Record<string, string | string[]>): Href {
  const inPath = new Set(pathname.split('/'));
  const pairs = Object.entries(params).flatMap(([k, v]) => (Array.isArray(v) ? v : [v]).filter((x) => !inPath.has(x)).map((x) => `${encodeURIComponent(k)}=${encodeURIComponent(x)}`));
  return (pairs.length ? `${pathname}?${pairs.join('&')}` : pathname) as Href;
}

// The URL a locked or signed-out user was heading to; unlock and sign-in open it.
let pendingHref: Href | null = null;
export function takePendingHref() {
  const href = pendingHref;
  pendingHref = null;
  return href;
}

// How long the app may sit in the background (share sheet, permission dialog, deep link hand-off) before it asks for the PIN again.
export const LOCK_GRACE_MS = 30_000;
export const shouldLockOnReturn = (leftAt: number, now: number) => now - leftAt >= LOCK_GRACE_MS;

// Where a URL must be redirected for the current session, or null when it may open. Unknown routes are protected.
export function guardRedirect(segments: readonly string[], { status, hasOnboarded }: GuardState): GuardTarget | null {
  const root = segments[0] ?? '';
  // A locked session shows nothing but the PIN: public routes (guest tracking, legal, help) wait behind it too.
  if (status === 'locked' && !LOCKED_OPEN.has(root) && !(root === '(auth)' && segments[1] === 'lock')) return '/lock';
  if (isPublicRoute(segments)) return null;
  if (root === '(auth)') return status === 'locked' && segments[1] !== 'lock' ? '/lock' : null;
  if (!hasOnboarded) return '/language';
  if (status === 'signedOut') return '/welcome';
  if (status === 'locked') return '/lock';
  return null;
}

// Keeps deep links behind onboarding, sign-in and the PIN lock, and locks the app after a long stay in the background.
export function useRouteGuard() {
  const router = useRouter();
  const segments = useSegments();
  const status = useAuthStore((s) => s.status);
  const pinSet = useAuthStore((s) => s.pinSet);
  const lock = useAuthStore((s) => s.lock);
  const hasOnboarded = useOnboardingStore((s) => s.hasOnboarded);
  const navReady = !!useRootNavigationState()?.key;
  const target = guardRedirect(segments, { status, hasOnboarded });
  const pathname = usePathname();
  const query = JSON.stringify(useGlobalSearchParams());
  const inAuth = segments[0] === '(auth)';
  const lastStatus = useRef(status);

  // Re-runs per path: a deep link can land on top of the redirect, and the cover must never outlive it.
  useEffect(() => {
    // Signing out on a private screen must not bring the next sign-in back to it.
    const signedOutHere = lastStatus.current !== status;
    lastStatus.current = status;
    if (!navReady || !target) return;
    if (!inAuth && (target === '/lock' || (target === '/welcome' && !signedOutHere))) pendingHref = withQuery(pathname, JSON.parse(query) as Record<string, string | string[]>);
    else if (target === '/welcome') pendingHref = null;
    if (router.canDismiss()) router.dismissAll();
    router.replace(target);
  }, [navReady, router, target, pathname, query, inAuth, status]);

  // Locks on return, not on leave: navigating in the background blanks the Android window; share sheets return within the grace.
  useEffect(() => {
    if (!pinSet) return;
    let leftAt: number | null = null;
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'background') leftAt ??= Date.now();
      if (next !== 'active' || leftAt === null) return;
      if (shouldLockOnReturn(leftAt, Date.now())) lock();
      leftAt = null;
    });
    return () => sub.remove();
  }, [lock, pinSet]);

  return target;
}
