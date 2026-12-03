import type { BusinessOverview, Invoice, TeamMember } from '../types';
import { daysFromNow, hoursFromNow, usd } from './base';

export const businessOverview: BusinessOverview = {
  companyName: 'Haddad Ceramics Studio',
  shipmentsThisMonth: 386,
  shipmentsDelta: 0.142,
  onTimeRate: 0.964,
  spend: usd(6_842.35),
  avgCost: usd(17.73),
  activeShipments: 17,
  weekly: [
    { label: 'Mon', value: 15 },
    { label: 'Tue', value: 18 },
    { label: 'Wed', value: 16 },
    { label: 'Thu', value: 19 },
    { label: 'Fri', value: 15 },
    { label: 'Sat', value: 7 },
    { label: 'Sun', value: 2 },
  ],
  topDestinations: [
    { city: 'New York', count: 171 },
    { city: 'Los Angeles', count: 94 },
    { city: 'London', count: 63 },
    { city: 'Toronto', count: 31 },
    { city: 'Dubai', count: 27 },
  ],
};

export const invoices: Invoice[] = [
  { id: 'inv_1125', number: 'INV-2026-1125', period: 'November 2026', issuedAt: daysFromNow(-1), dueAt: daysFromNow(14), amount: usd(6_214.8), status: 'due', shipments: 338 },
  { id: 'inv_1025', number: 'INV-2026-1025', period: 'October 2026', issuedAt: daysFromNow(-32), dueAt: daysFromNow(-17), amount: usd(5_538.15), status: 'paid', shipments: 318 },
  { id: 'inv_0925', number: 'INV-2026-0925', period: 'September 2026', issuedAt: daysFromNow(-62), dueAt: daysFromNow(-47), amount: usd(4_806.9), status: 'paid', shipments: 287 },
  { id: 'inv_0825', number: 'INV-2026-0825', period: 'August 2026', issuedAt: daysFromNow(-93), dueAt: daysFromNow(-78), amount: usd(1_932.45), status: 'overdue', shipments: 112 },
];

export const team: TeamMember[] = [
  { id: 'tm_1', name: 'Leila Haddad', email: 'leila@haddadceramics.example', initials: 'LH', role: 'owner', status: 'active', lastActive: hoursFromNow(0) },
  { id: 'tm_2', name: 'Owen Gallagher', email: 'owen@haddadceramics.example', initials: 'OG', role: 'admin', status: 'active', lastActive: hoursFromNow(-2) },
  { id: 'tm_3', name: 'Priyanka Venkataraman-Shaw', email: 'priyanka@haddadceramics.example', initials: 'PS', role: 'dispatcher', status: 'active', lastActive: hoursFromNow(-6) },
  { id: 'tm_4', name: 'Daniel Okafor', email: 'daniel.okafor@studiolink.example', initials: 'DO', role: 'viewer', status: 'active', lastActive: daysFromNow(-3) },
  { id: 'tm_5', name: 'Yuki Tanaka', email: 'yuki@haddadceramics.example', initials: 'YT', role: 'dispatcher', status: 'invited' },
];
