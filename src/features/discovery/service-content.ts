import type { Href } from 'expo-router';

import type { serviceIcons } from '@/illustrations';
import { PROTECTION, type ServiceItem, type ServiceType, type VehicleType } from '@/services';

export type ServiceArtKey = keyof typeof serviceIcons;

export type ServiceArtItem = { id: string; title: string; art: ServiceArtKey; badge?: string };

export type ServiceContent = {
  type: ServiceType;
  title: string;
  tagline: string;
  cta: string;
  art: ServiceArtKey;
  vehicle: VehicleType;
  sampleKm: number;
  sampleKg: number;
  highlights: readonly { title: string; body: string }[];
  steps: readonly string[];
};

export const SERVICE_CONTENT: Record<ServiceType, ServiceContent> = {
  courier: {
    type: 'courier',
    title: 'Courier',
    cta: 'Book a courier',
    tagline: 'A bike courier collects in minutes and rides straight to the door. Ideal for keys, documents and small boxes.',
    art: 'courier',
    vehicle: 'bike',
    sampleKm: 5,
    sampleKg: 1,
    highlights: [
      { title: 'Under 40 minutes', body: 'Most same-city drops land in 20 to 40 minutes.' },
      { title: 'Delivery code', body: 'The recipient shares a 4-digit code at handover.' },
      { title: 'Live map', body: 'Watch the courier ride in real time and chat any time.' },
    ],
    steps: ['Pick up and drop-off', 'Parcel size and weight', 'Pay and track live'],
  },
  send: {
    type: 'send',
    title: 'Send a parcel',
    cta: 'Send a parcel',
    tagline: 'Door-to-door delivery for anything up to 120 kg, matched to the right vehicle automatically.',
    art: 'send',
    vehicle: 'car',
    sampleKm: 8,
    sampleKg: 3,
    highlights: [
      { title: 'Right-sized vehicle', body: 'Bike, car, van or truck, priced by distance and weight.' },
      { title: 'Protection add-on', body: `Cover loss or damage up to {usd:${PROTECTION.coverUsd}} for {usd:${PROTECTION.priceUsd}}.` },
      { title: 'Schedule ahead', body: 'Book a pickup window up to 7 days out.' },
    ],
    steps: ['Where from and to', 'What you are sending', 'When to collect'],
  },
  car: {
    type: 'car',
    title: 'Car',
    cta: 'Book a car',
    tagline: 'A car keeps fragile and medium parcels upright and out of the rain. Fits up to three boxes.',
    art: 'car',
    vehicle: 'car',
    sampleKm: 8,
    sampleKg: 6,
    highlights: [
      { title: 'Climate controlled', body: 'Good for plants, cakes, art and electronics.' },
      { title: 'Up to 40 kg', body: 'Three medium boxes or one large suitcase.' },
      { title: 'Handled with care', body: 'Fragile parcels get a tag and ride upright.' },
    ],
    steps: ['Pick up and drop-off', 'Mark as fragile', 'Pay and track live'],
  },
  truck: {
    type: 'truck',
    title: 'Truck',
    cta: 'Book a truck',
    tagline: 'Box trucks for pallets, appliances and bulk orders, with a driver who helps load.',
    art: 'truck',
    vehicle: 'truck',
    sampleKm: 12,
    sampleKg: 300,
    highlights: [
      { title: 'Up to 3.5 tonnes', body: 'Pallets, appliances, building materials.' },
      { title: 'Tail lift', body: 'Heavy items go up without lifting by hand.' },
      { title: 'Invoice ready', body: 'Business accounts get one monthly invoice.' },
    ],
    steps: ['Load address', 'Cargo and helpers', 'Pick a time slot'],
  },
  moving: {
    type: 'moving',
    title: 'Moving',
    cta: 'Book a move',
    tagline: 'A truck and two helpers for your home move, priced upfront.',
    art: 'moving',
    vehicle: 'truck',
    sampleKm: 10,
    sampleKg: 400,
    highlights: [],
    steps: [],
  },
  international: {
    type: 'international',
    title: 'International',
    cta: 'Send abroad',
    tagline: 'Send to 40+ countries with customs paperwork done in the app.',
    art: 'international',
    vehicle: 'van',
    sampleKm: 40,
    sampleKg: 2,
    highlights: [],
    steps: [],
  },
  ride: {
    type: 'ride',
    title: 'Ride along',
    cta: 'Book a ride',
    tagline: 'Travel with your parcel when you need to hand it over in person, like signed contracts or a gift.',
    art: 'ride',
    vehicle: 'car',
    sampleKm: 7,
    sampleKg: 2,
    highlights: [
      { title: 'You ride too', body: 'Seat for one passenger plus the parcel.' },
      { title: 'Waiting included', body: 'Up to 10 minutes at the drop-off at no charge.' },
      { title: 'Round trips', body: 'Add a return leg in one booking.' },
    ],
    steps: ['Your pickup point', 'Where you are heading', 'Ride and deliver'],
  },
};

export const serviceHref = (type: ServiceType): Href => {
  if (type === 'moving') return '/services/moving';
  if (type === 'international') return '/services/international';
  return { pathname: '/services/[type]', params: { type } };
};

export const isServiceType = (value: string | undefined): value is ServiceType => !!value && value in SERVICE_CONTENT;

export type ServiceTile = ServiceArtItem & { href: Href };

export const serviceArtItems = (services: readonly ServiceItem[]): ServiceTile[] => [
  ...services.map((s) => ({ id: s.id, title: s.title, art: SERVICE_CONTENT[s.type].art, badge: s.badge, href: serviceHref(s.type) })),
  { id: 'svc_locker', title: 'Lockers', art: 'locker', href: '/lockers' },
];
