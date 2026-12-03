export type MapPoint = { x: number; y: number };

export type MapLandmark = { text: string; at: MapPoint; kind?: 'street' | 'area' | 'water' };

export type MapSummaryInput = {
  // Who is moving, e.g. "Sam" or "Your courier".
  subject: string;
  from: MapPoint;
  to: MapPoint;
  // Spoken name of the destination, e.g. "you" or "the drop-off".
  toLabel?: string;
  // Map units (y grows southwards) to metres.
  metersPerUnit: number;
  etaMinutes?: number;
  // Direction of travel: compass degrees, or the previous position.
  heading?: number | MapPoint;
  landmarks?: readonly MapLandmark[];
  // Landmarks further than this (map units) are not mentioned.
  landmarkRadius?: number;
  arrived?: boolean;
};

export type MapSummaryResult = { text: string; distance?: string; direction?: string; heading?: string; eta?: string; near?: string };

const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'] as const;
export type CompassWord = (typeof COMPASS)[number];

// Compass bearing in degrees (0 = north, 90 = east) on a screen-space map where y points south.
export function bearingDegrees(from: MapPoint, to: MapPoint) {
  const deg = (Math.atan2(to.x - from.x, from.y - to.y) * 180) / Math.PI;
  return (deg + 360) % 360;
}

export function compassWord(degrees: number): CompassWord {
  const i = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return COMPASS[i];
}

export const distanceUnits = (a: MapPoint, b: MapPoint) => Math.hypot(b.x - a.x, b.y - a.y);

// Spoken distance: 50 m steps under a kilometre, one decimal above.
export function spokenDistance(meters: number) {
  if (!Number.isFinite(meters) || meters < 0) return 'unknown distance';
  if (meters < 50) return 'less than 50 metres';
  if (meters < 1000) {
    const m = Math.round(meters / 50) * 50;
    return m >= 1000 ? '1 kilometre' : `${m} metres`;
  }
  const km = Math.round(meters / 100) / 10;
  return `${km % 1 === 0 ? km.toFixed(0) : km.toFixed(1)} ${km === 1 ? 'kilometre' : 'kilometres'}`;
}

export function formatEta(minutes: number) {
  if (!Number.isFinite(minutes) || minutes < 0) return undefined;
  if (minutes < 1) return 'less than a minute';
  const m = Math.round(minutes);
  return `about ${m} ${m === 1 ? 'minute' : 'minutes'}`;
}

export function nearestLandmark(point: MapPoint, landmarks: readonly MapLandmark[] = [], radius = Infinity) {
  let best: MapLandmark | undefined;
  let bestD = radius;
  for (const l of landmarks) {
    const d = distanceUnits(point, l.at);
    if (d <= bestD) {
      best = l;
      bestD = d;
    }
  }
  return best;
}

const headingOf = (from: MapPoint, heading: MapSummaryInput['heading']) => {
  if (heading === undefined) return undefined;
  if (typeof heading === 'number') return compassWord(heading);
  return distanceUnits(heading, from) > 0 ? compassWord(bearingDegrees(heading, from)) : undefined;
};

// A spoken alternative to the map: distance, where the subject is relative to the destination, heading, landmark and ETA.
export function summarizeMap({ subject, from, to, toLabel = 'you', metersPerUnit, etaMinutes, heading, landmarks, landmarkRadius, arrived }: MapSummaryInput): MapSummaryResult {
  const near = nearestLandmark(from, landmarks, landmarkRadius)?.text;
  if (arrived) {
    const text = `${subject} has arrived${toLabel === 'you' ? '' : ` at ${toLabel}`}.`;
    return { text, near };
  }
  const meters = distanceUnits(from, to) * metersPerUnit;
  const distance = spokenDistance(meters);
  const direction = meters >= 50 ? compassWord(bearingDegrees(to, from)) : undefined;
  const moving = headingOf(from, heading);
  const eta = etaMinutes === undefined ? undefined : formatEta(etaMinutes);
  const where = [`${subject} is ${distance} away`, direction ? `${direction} of ${toLabel}` : undefined, moving ? `heading ${moving}` : undefined, near ? `near ${near}` : undefined].filter(Boolean).join(', ');
  const text = `${where}.${eta ? ` Arriving in ${eta}.` : ''}`;
  return { text, distance, direction, heading: moving, eta, near };
}

// Short progress line for live announcements, e.g. "Rider 600 metres away, heading north".
export function progressLine(subject: string, meters: number, headingDegrees?: number) {
  return `${subject} ${spokenDistance(meters)} away${headingDegrees === undefined ? '' : `, heading ${compassWord(headingDegrees)}`}`;
}
