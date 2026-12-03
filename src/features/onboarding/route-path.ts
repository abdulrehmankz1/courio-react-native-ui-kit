export type RoutePoint = readonly [x: number, y: number, angle: number];

export function unwrapAngles(angles: readonly number[]): number[] {
  const out: number[] = [];
  angles.forEach((a, i) => {
    if (i === 0) return out.push(a);
    const prev = out[i - 1];
    out.push(prev + ((((a - prev) % 360) + 540) % 360) - 180);
  });
  return out;
}

export function smoothHeadings(points: readonly RoutePoint[], passes = 3): RoutePoint[] {
  let angles = unwrapAngles(points.map((p) => p[2]));
  for (let pass = 0; pass < passes; pass++) {
    angles = angles.map((a, i) => ((angles[i - 1] ?? a) + 2 * a + (angles[i + 1] ?? a)) / 4);
  }
  return points.map((p, i) => [p[0], p[1], angles[i]] as const);
}

export function sampleRoute(points: readonly RoutePoint[], t: number) {
  'worklet';
  const last = points.length - 1;
  const f = Math.min(Math.max(t, 0), 1) * last;
  const i = Math.min(Math.floor(f), last - 1);
  const k = f - i;
  const a = points[i];
  const b = points[i + 1];
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, angle: a[2] + (b[2] - a[2]) * k };
}
