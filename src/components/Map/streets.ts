import type { MapStreetRef } from '@/services';

export type MapStreet = { at: number; name: string };

export type MapPoint = { x: number; y: number };

// Mirrors the street grid drawn by `CityMap` (390×600 viewBox); keep both in sync.
export const cityMapStreets = {
  vertical: [
    { at: 70, name: 'Driggs Ave' },
    { at: 170, name: 'Bedford Ave' },
    { at: 270, name: 'Berry St' },
    { at: 350, name: 'Wythe Ave' },
  ],
  horizontal: [
    { at: 90, name: 'N 9th St' },
    { at: 210, name: 'N 7th St' },
    { at: 330, name: 'Metropolitan Ave' },
    { at: 450, name: 'Grand St' },
    { at: 540, name: 'S 1st St' },
  ],
} as const satisfies Record<'vertical' | 'horizontal', readonly MapStreet[]>;

const nearest = (list: readonly MapStreet[], v: number) => list.reduce((best, s) => (Math.abs(s.at - v) < Math.abs(best.at - v) ? s : best), list[0]);

const streetAt = (list: readonly MapStreet[], name: string) => {
  const street = list.find((s) => s.name === name);
  if (!street) throw new Error(`Unknown CityMap street "${name}"`);
  return street.at;
};

const resolve = (list: readonly MapStreet[], ref: MapStreetRef) => (typeof ref === 'string' ? streetAt(list, ref) : (streetAt(list, ref[0]) + streetAt(list, ref[1])) / 2);

// Map coordinates for a vertical and a horizontal street (or the block midway between two).
export const streetPoint = ({ v, h }: { v: MapStreetRef; h: MapStreetRef }): MapPoint => ({ x: resolve(cityMapStreets.vertical, v), y: resolve(cityMapStreets.horizontal, h) });

// The closest street and cross streets for a point on the map.
export function describeMapPoint(p: MapPoint) {
  const v = nearest(cityMapStreets.vertical, p.x);
  const h = nearest(cityMapStreets.horizontal, p.y);
  return { street: Math.abs(v.at - p.x) < Math.abs(h.at - p.y) ? v.name : h.name, cross: `${v.name} & ${h.name}` };
}
