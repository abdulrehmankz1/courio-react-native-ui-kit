import type { Locker } from '../types';

export const lockers: Locker[] = [
  { id: 'lk_bedford', name: 'Bedford Ave station', line1: '120 Bedford Ave', area: 'Williamsburg', distanceKm: 0.4, hours: 'Open 24/7', freeSlots: 6, sizes: ['S', 'M'], lat: 40.7172, lng: -73.9566, map: { v: 'Bedford Ave', h: ['N 7th St', 'Metropolitan Ave'] } },
  { id: 'lk_mccarren', name: 'McCarren Park gate', line1: '776 Lorimer St', area: 'Greenpoint', distanceKm: 0.9, hours: '6:00 AM – 11:00 PM', freeSlots: 2, sizes: ['S', 'M', 'L'], lat: 40.7203, lng: -73.9512, map: { v: 'Driggs Ave', h: ['N 9th St', 'N 7th St'] } },
  { id: 'lk_domino', name: 'Domino Park kiosk', line1: '15 River St', area: 'Williamsburg', distanceKm: 1.3, hours: 'Open 24/7', freeSlots: 11, sizes: ['S', 'M', 'L'], lat: 40.7142, lng: -73.9681, map: { v: 'Wythe Ave', h: 'Grand St' } },
  { id: 'lk_grand', name: 'Grand St pharmacy', line1: '402 Grand St', area: 'Williamsburg', distanceKm: 1.6, hours: '8:00 AM – 10:00 PM', freeSlots: 0, sizes: ['S'], lat: 40.7116, lng: -73.9579, map: { v: 'Berry St', h: 'Grand St' } },
  { id: 'lk_union', name: 'Union Square', line1: '33 E 17th St', area: 'Union Square', distanceKm: 4.2, hours: 'Open 24/7', freeSlots: 9, sizes: ['S', 'M', 'L'], lat: 40.7368, lng: -73.9898, map: { v: 'Berry St', h: 'N 9th St' } },
];
