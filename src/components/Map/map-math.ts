export type Point = { x: number; y: number };
export type Size = { width: number; height: number };

export const MAX_ZOOM = 4;
export const MIN_ZOOM = 1;
const OVERSHOOT = 0.18;

export function clamp(value: number, min: number, max: number) {
  'worklet';
  return Math.min(max, Math.max(min, value));
}

// Uniform scale at which the content just covers the viewport.
export function coverScale(view: Size, content: Size) {
  'worklet';
  if (view.width <= 0 || view.height <= 0) return 1;
  return Math.max(view.width / content.width, view.height / content.height);
}

// Keeps an offset inside the content bounds; content smaller than the view stays centred.
export function clampOffset(offset: number, viewSize: number, contentSize: number) {
  'worklet';
  if (contentSize <= viewSize) return (viewSize - contentSize) / 2;
  return clamp(offset, viewSize - contentSize, 0);
}

export function clampZoom(zoom: number, min?: number, max?: number) {
  'worklet';
  return clamp(zoom, min ?? MIN_ZOOM, max ?? MAX_ZOOM);
}

// Lets a pinch run slightly past the limits so release can spring back.
export function softZoom(zoom: number, min?: number, max?: number) {
  'worklet';
  return clamp(zoom, (min ?? MIN_ZOOM) * (1 - OVERSHOOT), (max ?? MAX_ZOOM) * (1 + OVERSHOOT));
}

// Offset that keeps the content point under `focal` fixed while zoom goes from `from` to `to`.
export function zoomAbout(offset: number, from: number, to: number, focal: number) {
  'worklet';
  return focal - ((focal - offset) * to) / from;
}

// Camera offset that puts `target` (content units) at `anchor` of the viewport.
export function followOffset(target: number, zoom: number, unit: number, viewSize: number, contentSize: number, anchor: number) {
  'worklet';
  return clampOffset(viewSize * anchor - target * unit * zoom, viewSize, contentSize * zoom);
}

export function mixValue(from: number, to: number, t: number) {
  'worklet';
  return from + (to - from) * t;
}

// Zoom to apply when a double tap toggles between fit and a closer view.
export function doubleTapZoom(current: number, min?: number, max?: number) {
  'worklet';
  const lo = min ?? MIN_ZOOM;
  return current > lo * 1.15 ? lo : Math.min(max ?? MAX_ZOOM, lo * 2.4);
}

export type Bounds = { minX: number; minY: number; maxX: number; maxY: number };
export type EdgePadding = { top: number; right: number; bottom: number; left: number };
export type Camera = { zoom: number; tx: number; ty: number };

// Smallest box (content units) containing every point.
export function boundsOf(points: readonly Point[]): Bounds {
  'worklet';
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  return points.length ? { minX, minY, maxX, maxY } : { minX: 0, minY: 0, maxX: 0, maxY: 0 };
}

export const toPadding = (p: number | Partial<EdgePadding> = 0): EdgePadding =>
  typeof p === 'number' ? { top: p, right: p, bottom: p, left: p } : { top: p.top ?? 0, right: p.right ?? 0, bottom: p.bottom ?? 0, left: p.left ?? 0 };

// Offset range for fitting: the map covers the padded area (edges may sit under the padding UI) and never drifts off it.
export function fitOffset(offset: number, viewSize: number, contentSize: number, padStart: number, padEnd: number) {
  'worklet';
  const lo = viewSize - padEnd - contentSize;
  const hi = padStart;
  return clamp(offset, Math.min(lo, hi), Math.max(lo, hi));
}

// Camera that fits `bounds` inside the padded viewport; a single point (or a zero-size box) uses `pointZoom`.
export function fitBounds(bounds: Bounds, view: Size, content: Size, unit: number, padding: EdgePadding, min?: number, max?: number, pointZoom?: number) {
  'worklet';
  const availW = Math.max(1, view.width - padding.left - padding.right);
  const availH = Math.max(1, view.height - padding.top - padding.bottom);
  const bw = (bounds.maxX - bounds.minX) * unit;
  const bh = (bounds.maxY - bounds.minY) * unit;
  const fit = bw <= 0 && bh <= 0 ? (pointZoom ?? 2.4) : Math.min(bw > 0 ? availW / bw : Infinity, bh > 0 ? availH / bh : Infinity);
  const zoom = clampZoom(fit, min, max);
  const cx = ((bounds.minX + bounds.maxX) / 2) * unit * zoom;
  const cy = ((bounds.minY + bounds.maxY) / 2) * unit * zoom;
  return {
    zoom,
    tx: fitOffset(padding.left + availW / 2 - cx, view.width, content.width * unit * zoom, padding.left, padding.right),
    ty: fitOffset(padding.top + availH / 2 - cy, view.height, content.height * unit * zoom, padding.top, padding.bottom),
  };
}
