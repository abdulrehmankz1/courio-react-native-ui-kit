import { splashRoadPoints } from '@/illustrations';

import { resolveLaunchRoute } from '../launch';
import { sampleRoute, smoothHeadings, unwrapAngles } from '../route-path';

describe('resolveLaunchRoute', () => {
  test.each([
    [{ hasOnboarded: false, status: 'signedOut', pinSet: false }, '/language'],
    [{ hasOnboarded: true, status: 'signedOut', pinSet: true }, '/welcome'],
    [{ hasOnboarded: true, status: 'signedIn', pinSet: false }, '/home'],
    [{ hasOnboarded: true, status: 'signedIn', pinSet: true }, '/lock'],
    [{ hasOnboarded: true, status: 'locked', pinSet: false }, '/lock'],
  ] as const)('%o → %s', (state, route) => {
    expect(resolveLaunchRoute(state)).toBe(route);
  });
});

describe('splash route path', () => {
  test('unwrapAngles takes the shortest arc', () => {
    expect(unwrapAngles([170, -170, -150])).toEqual([170, 190, 210]);
  });

  test('smoothed heading never jumps more than the raw maximum between samples', () => {
    const raw = unwrapAngles(splashRoadPoints.map((p) => p[2]));
    const smooth = smoothHeadings(splashRoadPoints).map((p) => p[2]);
    const maxStep = (a: number[]) => Math.max(...a.slice(1).map((v, i) => Math.abs(v - a[i])));
    expect(maxStep(smooth)).toBeLessThan(maxStep(raw));
    expect(smooth).toHaveLength(splashRoadPoints.length);
  });

  test('sampleRoute interpolates between points and clamps', () => {
    const pts = [[0, 0, 0], [10, 20, 30]] as const;
    expect(sampleRoute(pts, 0.5)).toEqual({ x: 5, y: 10, angle: 15 });
    expect(sampleRoute(pts, 2)).toEqual({ x: 10, y: 20, angle: 30 });
    expect(sampleRoute(pts, -1)).toEqual({ x: 0, y: 0, angle: 0 });
  });
});
