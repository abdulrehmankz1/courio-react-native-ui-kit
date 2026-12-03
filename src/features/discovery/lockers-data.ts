import { streetPoint } from '@/components';
import { getLockers, type Address, type Locker } from '@/services';

export type LockerPin = Locker & { x: number; y: number };

export const getLockerPins = async (): Promise<LockerPin[]> => (await getLockers()).map((l) => ({ ...l, ...streetPoint(l.map) }));

export const lockerAddress = (l: Locker): Address => ({
  id: l.id,
  label: `Courio Locker · ${l.name}`,
  line1: l.line1,
  area: l.area,
  city: 'New York',
  country: 'United States',
  lat: l.lat,
  lng: l.lng,
  contactName: 'Courio Lockers',
  phone: '+12125550100',
  isDefault: false,
  kind: 'other',
});
