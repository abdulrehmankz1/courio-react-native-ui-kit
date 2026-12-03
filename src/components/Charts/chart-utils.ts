export type ChartPoint = { label: string; value: number };

export type Plot = { x: number; y: number };

const NICE_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

export function niceMax(max: number) {
  if (!(max > 0)) return 1;
  const exp = 10 ** Math.floor(Math.log10(max));
  const step = NICE_STEPS.find((s) => s * exp >= max) ?? 10;
  return step * exp;
}

export function clamp01(v: number) {
  'worklet';
  return Math.min(1, Math.max(0, v));
}

export function plotLine(values: readonly number[], width: number, height: number, max: number, inset = 0): Plot[] {
  const span = Math.max(1, values.length - 1);
  return values.map((v, i) => ({ x: inset + (i / span) * (width - inset * 2), y: height - (clamp01(v / max) * height) }));
}

export function buildLinePath(points: readonly Plot[]) {
  if (points.length === 0) return '';
  let d = `M${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const mx = (a.x + b.x) / 2;
    d += ` C${mx.toFixed(2)},${a.y.toFixed(2)} ${mx.toFixed(2)},${b.y.toFixed(2)} ${b.x.toFixed(2)},${b.y.toFixed(2)}`;
  }
  return d;
}

export function buildAreaPath(points: readonly Plot[], baseline: number) {
  if (points.length === 0) return '';
  const last = points[points.length - 1];
  return `${buildLinePath(points)} L${last.x.toFixed(2)},${baseline} L${points[0].x.toFixed(2)},${baseline} Z`;
}

export function pathLength(points: readonly Plot[]) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  return Math.ceil(total * 1.25) + 2;
}

export const peakIndex = (values: readonly number[]) => values.reduce((best, v, i) => (v > values[best] ? i : best), 0);
