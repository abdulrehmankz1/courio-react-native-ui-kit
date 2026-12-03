import type { Point } from './map-math';

// Polyline with cumulative arc lengths, so progress maps to distance travelled rather than point index.
export type RoutePath = { xs: readonly number[]; ys: readonly number[]; cum: readonly number[]; length: number };

export type RouteHead = { x: number; y: number; heading: number };

const HEADING_WINDOW = 22;

export function polylineLength(points: readonly Point[]) {
  'worklet';
  let total = 0;
  for (let i = 1; i < points.length; i++) total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  return total;
}

export function buildRoute(points: readonly Point[]): RoutePath {
  'worklet';
  const xs: number[] = [];
  const ys: number[] = [];
  const cum: number[] = [];
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    if (i > 0) total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    xs.push(points[i].x);
    ys.push(points[i].y);
    cum.push(total);
  }
  return { xs, ys, cum, length: total };
}

// Shortest signed turn from one heading to another, in degrees.
export function turnDelta(from: number, to: number) {
  'worklet';
  return ((((to - from) % 360) + 540) % 360) - 180;
}

// Heading in degrees for a screen-space direction: 0 = up, 90 = right.
export function headingOf(dx: number, dy: number) {
  'worklet';
  if (dx === 0 && dy === 0) return 0;
  return ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
}

export function pointAtDistance(route: RoutePath, distance: number): Point {
  'worklet';
  const n = route.xs.length;
  if (n === 0) return { x: 0, y: 0 };
  if (n === 1 || distance <= 0) return { x: route.xs[0], y: route.ys[0] };
  if (distance >= route.length) return { x: route.xs[n - 1], y: route.ys[n - 1] };
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (route.cum[mid] <= distance) lo = mid;
    else hi = mid;
  }
  const span = route.cum[hi] - route.cum[lo];
  const k = span > 0 ? (distance - route.cum[lo]) / span : 0;
  return { x: route.xs[lo] + (route.xs[hi] - route.xs[lo]) * k, y: route.ys[lo] + (route.ys[hi] - route.ys[lo]) * k };
}

export function pointAt(route: RoutePath, t: number): Point {
  'worklet';
  return pointAtDistance(route, Math.min(1, Math.max(0, t)) * route.length);
}

// Direction of travel at `t`, smoothed over `window` content units so corners turn gradually.
export function routeHeadingAt(route: RoutePath, t: number, window?: number) {
  'worklet';
  const w = window ?? HEADING_WINDOW;
  const d = Math.min(1, Math.max(0, t)) * route.length;
  const from = Math.max(0, Math.min(d - w, route.length - 2 * w));
  const to = Math.min(route.length, Math.max(d + w, 2 * w));
  const a = pointAtDistance(route, from);
  const b = pointAtDistance(route, to);
  return headingOf(b.x - a.x, b.y - a.y);
}

export function routeHead(route: RoutePath, t: number, window?: number): RouteHead {
  'worklet';
  const p = pointAt(route, t);
  return { x: p.x, y: p.y, heading: routeHeadingAt(route, t, window) };
}

// Splits the route at `t` into the covered part and what is left; both include the split point.
export function splitRoute(route: RoutePath, t: number): { covered: Point[]; remaining: Point[]; head: Point } {
  'worklet';
  const d = Math.min(1, Math.max(0, t)) * route.length;
  const head = pointAtDistance(route, d);
  const covered: Point[] = [];
  const remaining: Point[] = [head];
  for (let i = 0; i < route.xs.length; i++) {
    const p = { x: route.xs[i], y: route.ys[i] };
    if (route.cum[i] < d) covered.push(p);
    else if (route.cum[i] > d) remaining.push(p);
  }
  covered.push(head);
  return { covered, remaining, head };
}

// Progress (0..1) of the closest point on the route to `p`.
export function projectProgress(route: RoutePath, p: Point) {
  'worklet';
  const n = route.xs.length;
  if (n < 2 || route.length <= 0) return 0;
  let best = Infinity;
  let at = 0;
  for (let i = 1; i < n; i++) {
    const ax = route.xs[i - 1];
    const ay = route.ys[i - 1];
    const dx = route.xs[i] - ax;
    const dy = route.ys[i] - ay;
    const len2 = dx * dx + dy * dy;
    const k = len2 > 0 ? Math.min(1, Math.max(0, ((p.x - ax) * dx + (p.y - ay) * dy) / len2)) : 0;
    const dist = Math.hypot(ax + dx * k - p.x, ay + dy * k - p.y);
    if (dist < best) {
      best = dist;
      at = route.cum[i - 1] + (route.cum[i] - route.cum[i - 1]) * k;
    }
  }
  return at / route.length;
}

// Sub-route between two progress values; `to < from` walks it backwards.
export function sliceRoute(points: readonly Point[], from: number, to: number): Point[] {
  const route = buildRoute(points);
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  const start = pointAt(route, lo);
  const end = pointAt(route, hi);
  const inner = points.filter((_, i) => route.cum[i] > lo * route.length && route.cum[i] < hi * route.length);
  const out = [start, ...inner, end];
  return to < from ? out.reverse() : out;
}

export function pathData(points: readonly Point[]) {
  return points.map((p, i) => `${i ? 'L' : 'M'}${Math.round(p.x * 10) / 10} ${Math.round(p.y * 10) / 10}`).join('');
}
