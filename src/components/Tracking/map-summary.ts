import { distanceUnits, type MapSummaryInput } from '@/accessibility';
import { buildRoute, pointAt } from '@/components/Map';

import { DROP, MAP_LABELS, ROUTE_POINTS, toContent } from './map-geometry';

export type LiveMapSnapshot = { current: number; etaMinutes: number; arrived: boolean; legKm: number };

const ROUTE = buildRoute(ROUTE_POINTS);
const LANDMARKS = MAP_LABELS.map((l) => ({ text: l.text, at: toContent(l.at), kind: l.kind }));
const LANDMARK_RADIUS = 120;
const HEADING_STEP = 0.02;

// Spoken map alternative for the live trip; distance matches the route left (not a straight line).
export function liveMapSummary(subject: string, { current, etaMinutes, arrived, legKm }: LiveMapSnapshot): MapSummaryInput {
  const t = Math.min(1, Math.max(0, current));
  const from = pointAt(ROUTE, t);
  const straight = distanceUnits(from, DROP);
  const metersLeft = legKm * 1000 * (1 - t);
  return {
    subject,
    from,
    to: DROP,
    toLabel: 'the drop-off',
    metersPerUnit: straight > 0 ? metersLeft / straight : 0,
    etaMinutes,
    heading: t > HEADING_STEP ? pointAt(ROUTE, t - HEADING_STEP) : undefined,
    landmarks: LANDMARKS,
    landmarkRadius: LANDMARK_RADIUS,
    arrived,
  };
}
