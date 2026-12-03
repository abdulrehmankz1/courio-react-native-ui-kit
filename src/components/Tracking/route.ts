export type RoutePoint = readonly [x: number, y: number, angle: number];

export type RouteSample = { x: number; y: number; angle: number };

const clamp01 = (t: number) => {
  'worklet';
  return Math.min(1, Math.max(0, t));
};

export function angleDelta(from: number, to: number) {
  'worklet';
  return ((((to - from) % 360) + 540) % 360) - 180;
}

export function sampleRoute(points: readonly RoutePoint[], t: number): RouteSample {
  'worklet';
  const n = points.length;
  if (n === 0) return { x: 0, y: 0, angle: 0 };
  if (n === 1) return { x: points[0][0], y: points[0][1], angle: points[0][2] };
  const f = clamp01(t) * (n - 1);
  const i = Math.min(Math.floor(f), n - 2);
  const k = f - i;
  const a = points[i];
  const b = points[i + 1];
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, angle: a[2] + angleDelta(a[2], b[2]) * k };
}

// Vector-averages the heading over a window so corners turn gradually instead of snapping.
export function headingAt(points: readonly RoutePoint[], t: number, windowSize?: number, sampleCount?: number): number {
  'worklet';
  const window = windowSize ?? 0.035;
  const samples = sampleCount ?? 7;
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < samples; i++) {
    const at = t - window + (2 * window * i) / (samples - 1);
    const rad = (sampleRoute(points, at).angle * Math.PI) / 180;
    const weight = 1 - Math.abs(i - (samples - 1) / 2) / samples;
    sx += Math.sin(rad) * weight;
    sy += Math.cos(rad) * weight;
  }
  return ((Math.atan2(sx, sy) * 180) / Math.PI + 360) % 360;
}
