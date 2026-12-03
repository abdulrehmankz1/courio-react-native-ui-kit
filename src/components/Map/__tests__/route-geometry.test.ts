import { contrastRatio, themePresets } from '@/design-system';

import { buildRoute, pathData, pointAt, polylineLength, projectProgress, routeHead, routeHeadingAt, sliceRoute, splitRoute, turnDelta } from '../route-geometry';
import { mapBackgrounds, routeTones } from '../route-tones';

const L_SHAPE = [
  { x: 0, y: 100 },
  { x: 0, y: 0 },
  { x: 100, y: 0 },
];

describe('route geometry', () => {
  const route = buildRoute(L_SHAPE);

  test('polylineLength sums every segment', () => {
    expect(polylineLength(L_SHAPE)).toBe(200);
    expect(route.length).toBe(200);
    expect(polylineLength([])).toBe(0);
  });

  test('pointAt follows arc length and clamps to the ends', () => {
    expect(pointAt(route, 0.25)).toEqual({ x: 0, y: 50 });
    expect(pointAt(route, 0.75)).toEqual({ x: 50, y: 0 });
    expect(pointAt(route, -1)).toEqual({ x: 0, y: 100 });
    expect(pointAt(route, 2)).toEqual({ x: 100, y: 0 });
    expect(pointAt(buildRoute([]), 0.5)).toEqual({ x: 0, y: 0 });
  });

  test('heading points along the direction of travel (0 up, 90 right)', () => {
    expect(routeHeadingAt(route, 0.1)).toBeCloseTo(0);
    expect(routeHeadingAt(route, 0.9)).toBeCloseTo(90);
    const corner = routeHeadingAt(route, 0.5);
    expect(corner).toBeGreaterThan(10);
    expect(corner).toBeLessThan(80);
    expect(routeHead(route, 0.75)).toMatchObject({ x: 50, y: 0 });
  });

  test('heading turns corners gradually', () => {
    let max = 0;
    let prev = routeHeadingAt(route, 0);
    for (let i = 1; i <= 200; i++) {
      const next = routeHeadingAt(route, i / 200);
      max = Math.max(max, Math.abs(turnDelta(prev, next)));
      prev = next;
    }
    expect(max).toBeLessThan(10);
  });

  test('splitRoute shares the head point between covered and remaining', () => {
    const { covered, remaining, head } = splitRoute(route, 0.75);
    expect(head).toEqual({ x: 50, y: 0 });
    expect(covered).toEqual([{ x: 0, y: 100 }, { x: 0, y: 0 }, head]);
    expect(remaining).toEqual([head, { x: 100, y: 0 }]);
    expect(polylineLength(covered) + polylineLength(remaining)).toBeCloseTo(route.length);
  });

  test('projectProgress finds the closest point on the route', () => {
    expect(projectProgress(route, { x: 10, y: 50 })).toBeCloseTo(0.25);
    expect(projectProgress(route, { x: 50, y: -20 })).toBeCloseTo(0.75);
    expect(projectProgress(route, { x: 500, y: 0 })).toBe(1);
    expect(projectProgress(route, pointAt(route, 0.4))).toBeCloseTo(0.4);
  });

  test('sliceRoute cuts a leg and can walk it backwards', () => {
    expect(sliceRoute(L_SHAPE, 0.25, 0.75)).toEqual([{ x: 0, y: 50 }, { x: 0, y: 0 }, { x: 50, y: 0 }]);
    expect(sliceRoute(L_SHAPE, 0.75, 0.25)).toEqual([{ x: 50, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 50 }]);
  });

  test('turnDelta takes the short way round', () => {
    expect(turnDelta(350, 10)).toBe(20);
    expect(turnDelta(10, 350)).toBe(-20);
  });

  test('pathData writes a compact polyline', () => {
    expect(pathData(L_SHAPE)).toBe('M0 100L0 0L100 0');
  });
});

describe('route tones', () => {
  test.each(Object.values(themePresets).flatMap((p) => (['light', 'dark'] as const).map((s) => [p.name, s] as const)))('%s / %s is legible on the map', (name, scheme) => {
    const preset = Object.values(themePresets).find((p) => p.name === name);
    if (!preset) throw new Error(name);
    const tones = routeTones(preset[scheme], scheme === 'dark');
    for (const bg of mapBackgrounds(scheme === 'dark')) {
      expect(contrastRatio(tones.casing, bg)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(tones.progress, bg)).toBeGreaterThanOrEqual(3);
    }
    expect(contrastRatio(tones.progress, tones.base)).toBeGreaterThanOrEqual(2.5);
  });
});
