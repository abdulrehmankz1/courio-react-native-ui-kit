import { clamp as clampValue } from '@/components/Map/map-math';
import { cityMapViewBox, trackingRoutePoints } from '@/illustrations';

const P = trackingRoutePoints;
const LAST = P.length - 1;
const TURN_SPREAD = 1;
const TURN_TAPS = 3;

export const MAP_WIDTH = cityMapViewBox[0];
export const MAP_HEIGHT = cityMapViewBox[1];

export function routePoint(fraction: number) {
  'worklet';
  const c = clampValue(fraction, 0, 1) * LAST;
  const i = Math.min(LAST - 1, Math.floor(c));
  const k = c - i;
  const a = P[i];
  const b = P[i + 1];
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k };
}

function angleAt(cursor: number) {
  'worklet';
  const c = clampValue(cursor, 0, LAST);
  const i = Math.min(LAST - 1, Math.floor(c));
  const k = c - i;
  const a = P[i][2];
  let delta = P[i + 1][2] - a;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return a + delta * k;
}

// Heading in degrees (0 = up, 90 = right), averaged around the cursor so corners turn smoothly.
export function routeHeading(fraction: number, reverse?: boolean) {
  'worklet';
  const c = clampValue(fraction, 0, 1) * LAST;
  let sx = 0;
  let sy = 0;
  for (let j = -TURN_TAPS; j <= TURN_TAPS; j++) {
    const weight = TURN_TAPS + 1 - Math.abs(j);
    const rad = (angleAt(c + j * TURN_SPREAD) * Math.PI) / 180;
    sx += Math.sin(rad) * weight;
    sy += Math.cos(rad) * weight;
  }
  const deg = (Math.atan2(sx, sy) * 180) / Math.PI;
  return reverse ? deg + 180 : deg;
}
