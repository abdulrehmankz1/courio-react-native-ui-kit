import { boundsOf, type Bounds, type Point } from '@/components/Map';
import { cityMapViewBox, trackingDrop, trackingPickup, trackingRoutePoints } from '@/illustrations';

export const TILE = { width: cityMapViewBox[0], height: cityMapViewBox[1] };

// The live city sits in the middle of a 3×3 mirrored tiling, so the map always covers the screen, even zoomed out.
export const MAP_CONTENT = { width: TILE.width * 3, height: TILE.height * 3 };
export const TILE_OFFSET = { x: TILE.width, y: TILE.height };

export const toContent = (p: Point): Point => ({ x: p.x + TILE_OFFSET.x, y: p.y + TILE_OFFSET.y });

// The courier's own trip start sits on the street grid two blocks from pickup (tile coordinates).
export const RIDER_ORIGIN = { x: 70, y: 450 };

export const PICKUP = toContent(trackingPickup);
export const DROP = toContent(trackingDrop);
export const ORIGIN = toContent(RIDER_ORIGIN);

// Pickup → drop-off along the streets, in map content space.
export const ROUTE_POINTS: readonly Point[] = trackingRoutePoints.map(([x, y]) => toContent({ x, y }));

// Courier's ride from their start to the pickup, rounding the corner at (70, 540).
export const APPROACH_POINTS: readonly Point[] = [RIDER_ORIGIN, { x: 70, y: 528 }, { x: 72, y: 535 }, { x: 77, y: 538 }, { x: 84, y: 540 }, trackingPickup].map(toContent);

export function journeyBounds(withOrigin: boolean): Bounds {
  return boundsOf(withOrigin ? [...ROUTE_POINTS, ORIGIN] : ROUTE_POINTS);
}

export type MapLabelSpec = { id: string; text: string; at: Point; kind: 'street' | 'area' | 'water'; rotate?: number };

// Orientation labels for the fictional SoHo → Williamsburg trip, in tile coordinates.
export const MAP_LABELS: readonly MapLabelSpec[] = [
  { id: 'soho', text: 'SoHo', at: { x: 110, y: 590 }, kind: 'area' },
  { id: 'wburg', text: 'Williamsburg', at: { x: 330, y: 150 }, kind: 'area' },
  { id: 'river', text: 'East River', at: { x: 318, y: 446 }, kind: 'water' },
  { id: 'bridge', text: 'Williamsburg Br.', at: { x: 252, y: 388 }, kind: 'street' },
  { id: 'delancey', text: 'Delancey St', at: { x: 262, y: 540 }, kind: 'street' },
  { id: 'grand', text: 'Grand St', at: { x: 300, y: 330 }, kind: 'street' },
  { id: 'n7', text: 'N 7th St', at: { x: 100, y: 90 }, kind: 'street' },
  { id: 'kent', text: 'Kent Ave', at: { x: 350, y: 280 }, kind: 'street', rotate: -90 },
];
