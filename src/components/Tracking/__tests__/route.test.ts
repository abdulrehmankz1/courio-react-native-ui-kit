import { trackingRoutePoints } from '@/illustrations';

import { angleDelta, headingAt, sampleRoute, type RoutePoint } from '../route';

describe('angleDelta', () => {
  test.each([
    [0, 90, 90],
    [90, 0, -90],
    [350, 10, 20],
    [10, 350, -20],
    [180, -180, 0],
    [0, 540, 180 - 360],
  ])('%d -> %d = %d', (from, to, expected) => {
    expect(angleDelta(from, to)).toBeCloseTo(expected);
  });
});

describe('sampleRoute', () => {
  const pts: RoutePoint[] = [
    [0, 0, 350],
    [10, 0, 10],
  ];

  test('clamps to the ends', () => {
    expect(sampleRoute(pts, -1)).toEqual({ x: 0, y: 0, angle: 350 });
    expect(sampleRoute(pts, 2)).toEqual({ x: 10, y: 0, angle: 370 });
  });

  test('interpolates position and takes the short way round for angles', () => {
    const mid = sampleRoute(pts, 0.5);
    expect(mid.x).toBeCloseTo(5);
    expect(mid.angle).toBeCloseTo(360);
  });

  test('handles empty and single-point routes', () => {
    expect(sampleRoute([], 0.5)).toEqual({ x: 0, y: 0, angle: 0 });
    expect(sampleRoute([[3, 4, 45]], 0.5)).toEqual({ x: 3, y: 4, angle: 45 });
  });
});

describe('headingAt', () => {
  const maxStep = (fn: (t: number) => number) => {
    let max = 0;
    let prev = fn(0);
    for (let i = 1; i <= 400; i++) {
      const next = fn(i / 400);
      max = Math.max(max, Math.abs(angleDelta(prev, next)));
      prev = next;
    }
    return max;
  };

  test('turns corners more gradually than the raw samples', () => {
    const raw = maxStep((t) => sampleRoute(trackingRoutePoints, t).angle);
    const smooth = maxStep((t) => headingAt(trackingRoutePoints, t));
    expect(smooth).toBeLessThan(raw);
    expect(smooth).toBeLessThan(12);
  });

  test('matches the straight-line heading away from corners', () => {
    expect(Math.abs(angleDelta(headingAt(trackingRoutePoints, 0.3), 0))).toBeLessThan(0.5);
    expect(Math.abs(angleDelta(headingAt(trackingRoutePoints, 0.66), 90))).toBeLessThan(0.5);
  });
});
