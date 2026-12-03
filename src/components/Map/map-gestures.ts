import { scheduleOnRN } from 'react-native-worklets';
import { cancelAnimation, withDecay, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';

import { clampOffset, clampZoom, mixValue, softZoom, followOffset, zoomAbout, type Point } from './map-math';

export type MapParams = { vw: number; vh: number; w: number; h: number; unit: number; min: number; max: number; ax: number; ay: number; followZoom: number; hasTarget: boolean };

export type MapValues = {
  zoom: SharedValue<number>;
  tx: SharedValue<number>;
  ty: SharedValue<number>;
  blend: SharedValue<number>;
  params: SharedValue<MapParams>;
  target: SharedValue<Point>;
  reduce: SharedValue<boolean>;
  active: SharedValue<number>;
  pinching: SharedValue<boolean>;
  focal: SharedValue<Point>;
};

const SPRING = { damping: 26, stiffness: 260, mass: 1 };
const FOLLOW_MS = 420;

export function cameraOffset(s: MapValues) {
  'worklet';
  const p = s.params.value;
  const b = s.blend.value;
  if (b <= 0 || !p.hasTarget) return { x: s.tx.value, y: s.ty.value };
  const z = s.zoom.value;
  const t = s.target.value;
  return {
    x: mixValue(s.tx.value, followOffset(t.x, z, p.unit, p.vw, p.w, p.ax), b),
    y: mixValue(s.ty.value, followOffset(t.y, z, p.unit, p.vh, p.h, p.ay), b),
  };
}

function settleTo(s: MapValues, value: number, spring?: boolean) {
  'worklet';
  return s.reduce.value || spring === false ? value : withSpring(value, SPRING);
}

// Freezes any animation and turns a follow camera into a manual one; returns true if follow was paused.
export function grab(s: MapValues) {
  'worklet';
  cancelAnimation(s.tx);
  cancelAnimation(s.ty);
  cancelAnimation(s.zoom);
  cancelAnimation(s.blend);
  const wasFollowing = s.blend.value > 0;
  if (wasFollowing) {
    const o = cameraOffset(s);
    s.tx.value = o.x;
    s.ty.value = o.y;
    s.blend.value = 0;
  }
  return wasFollowing;
}

export function panBy(s: MapValues, dx: number, dy: number) {
  'worklet';
  const p = s.params.value;
  const z = s.zoom.value;
  s.tx.value = clampOffset(s.tx.value + dx, p.vw, p.w * z);
  s.ty.value = clampOffset(s.ty.value + dy, p.vh, p.h * z);
}

export function pinchBy(s: MapValues, factor: number, fx: number, fy: number) {
  'worklet';
  const p = s.params.value;
  const z = s.zoom.value;
  const next = softZoom(z * factor, p.min, p.max);
  s.tx.value = clampOffset(zoomAbout(s.tx.value, z, next, fx), p.vw, p.w * next);
  s.ty.value = clampOffset(zoomAbout(s.ty.value, z, next, fy), p.vh, p.h * next);
  s.zoom.value = next;
}

// Springs an overshot pinch back inside the zoom limits around the last focal point.
export function settleZoom(s: MapValues) {
  'worklet';
  const p = s.params.value;
  const z = s.zoom.value;
  const next = clampZoom(z, p.min, p.max);
  if (next === z) return;
  const f = s.focal.value;
  s.tx.value = settleTo(s, clampOffset(zoomAbout(s.tx.value, z, next, f.x), p.vw, p.w * next));
  s.ty.value = settleTo(s, clampOffset(zoomAbout(s.ty.value, z, next, f.y), p.vh, p.h * next));
  s.zoom.value = settleTo(s, next);
}

export function flingBy(s: MapValues, vx: number, vy: number) {
  'worklet';
  if (s.reduce.value || s.pinching.value) return;
  const p = s.params.value;
  const z = s.zoom.value;
  if (p.w * z > p.vw) s.tx.value = withDecay({ velocity: vx, clamp: [p.vw - p.w * z, 0], deceleration: 0.996 });
  if (p.h * z > p.vh) s.ty.value = withDecay({ velocity: vy, clamp: [p.vh - p.h * z, 0], deceleration: 0.996 });
}

// Animates the zoom to `zoom` around a viewport point; while following only the zoom changes.
export function zoomTo(s: MapValues, zoom: number, fx?: number, fy?: number) {
  'worklet';
  const p = s.params.value;
  cancelAnimation(s.zoom);
  cancelAnimation(s.tx);
  cancelAnimation(s.ty);
  const z = s.zoom.value;
  const next = clampZoom(zoom, p.min, p.max);
  if (s.blend.value <= 0) {
    const cx = fx ?? p.vw / 2;
    const cy = fy ?? p.vh / 2;
    s.tx.value = settleTo(s, clampOffset(zoomAbout(s.tx.value, z, next, cx), p.vw, p.w * next));
    s.ty.value = settleTo(s, clampOffset(zoomAbout(s.ty.value, z, next, cy), p.vh, p.h * next));
  }
  s.zoom.value = settleTo(s, next);
}

export function engageFollow(s: MapValues) {
  'worklet';
  const p = s.params.value;
  if (!p.hasTarget) return;
  cancelAnimation(s.blend);
  cancelAnimation(s.zoom);
  s.zoom.value = s.reduce.value ? p.followZoom : withTiming(p.followZoom, { duration: FOLLOW_MS });
  s.blend.value = s.reduce.value ? 1 : withTiming(1, { duration: FOLLOW_MS });
}

export function releaseFollow(s: MapValues) {
  'worklet';
  if (s.blend.value > 0) grab(s);
}

export function beginGesture(s: MapValues, onPaused: (follow: boolean) => void, onStart: () => void) {
  'worklet';
  if (grab(s)) scheduleOnRN(onPaused, false);
  if (s.active.value === 0) scheduleOnRN(onStart);
  s.active.value += 1;
}

export function endGesture(s: MapValues, onEnd: () => void) {
  'worklet';
  s.active.value = Math.max(0, s.active.value - 1);
  if (s.active.value === 0) scheduleOnRN(onEnd);
}

export function startPinch(s: MapValues, x: number, y: number) {
  'worklet';
  s.pinching.value = true;
  s.focal.value = { x, y };
}

export function movePinch(s: MapValues, scaleChange: number, x: number, y: number) {
  'worklet';
  const f = s.focal.value;
  pinchBy(s, scaleChange, f.x, f.y);
  s.focal.value = { x, y };
}

export function endPinch(s: MapValues) {
  'worklet';
  s.pinching.value = false;
  settleZoom(s);
}

// Stops following and moves the camera to an absolute zoom and offset.
export function flyTo(s: MapValues, zoom: number, tx: number, ty: number, animated?: boolean) {
  'worklet';
  grab(s);
  const go = (v: number) => (animated !== false && !s.reduce.value ? withTiming(v, { duration: FOLLOW_MS + 120 }) : v);
  s.zoom.value = go(zoom);
  s.tx.value = go(tx);
  s.ty.value = go(ty);
}
