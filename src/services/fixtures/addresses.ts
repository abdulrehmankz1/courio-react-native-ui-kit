import type { Address } from '../types';

export const addresses: Address[] = [
  { id: 'adr_home', label: 'Home', line1: '214 Bedford Ave, Apt 5C', area: 'Williamsburg', city: 'New York', country: 'United States', postcode: '11211', lat: 40.7178, lng: -73.9577, contactName: 'Leila Haddad', phone: '+13475550142', isDefault: true, kind: 'home' },
  { id: 'adr_work', label: 'Studio', line1: '88 Greene St, 3rd Floor', area: 'SoHo', city: 'New York', country: 'United States', postcode: '10013', lat: 40.7243, lng: -74.0018, contactName: 'Leila Haddad', phone: '+13475550142', isDefault: false, kind: 'work' },
  { id: 'adr_mom', label: "Mom's place", line1: '41 Roxborough Dr', area: 'Rosedale', city: 'Toronto', country: 'Canada', postcode: 'M4W 1P6', lat: 43.6815, lng: -79.3787, contactName: 'Nadia Haddad', phone: '+14165550193', isDefault: false, kind: 'other' },
  { id: 'adr_sam', label: 'Sam (brother)', line1: '12 Wilton Way, Flat 3', area: 'Hackney', city: 'London', country: 'United Kingdom', postcode: 'E8 1BG', lat: 51.5465, lng: -0.0647, contactName: 'Samir Haddad', phone: '+442079460117', isDefault: false, kind: 'other' },
  { id: 'adr_books', label: 'Paper & Pine Books', line1: '310 Valencia St', area: 'Mission District', city: 'San Francisco', country: 'United States', postcode: '94103', lat: 37.7671, lng: -122.4219, contactName: 'Jonah Whitfield', phone: '+14155550176', isDefault: false, kind: 'work' },
  { id: 'adr_dubai', label: 'Mariam, Dubai', line1: 'Apt 2304, Marina Gate 2', area: 'Dubai Marina', city: 'Dubai', country: 'United Arab Emirates', lat: 25.0857, lng: 55.1462, contactName: 'Mariam Al-Hashimi', phone: '+12125550171', isDefault: false, kind: 'other' },
  { id: 'adr_berlin', label: 'Jonas, Berlin', line1: 'Oderberger Str. 27', area: 'Prenzlauer Berg', city: 'Berlin', country: 'Germany', postcode: '10435', lat: 52.5393, lng: 13.4087, contactName: 'Jonas Becker', phone: '+493023125012', isDefault: false, kind: 'other' },
  { id: 'adr_tokyo', label: 'Haruto, Tokyo', line1: '2-14-5 Jingumae', area: 'Shibuya', city: 'Tokyo', country: 'Japan', postcode: '150-0001', lat: 35.6702, lng: 139.7027, contactName: 'Haruto Sato', phone: '+12125550185', isDefault: false, kind: 'other' },
  { id: 'adr_locker', label: 'Courio Locker · Union Sq', line1: '33 E 17th St', area: 'Union Square', city: 'New York', country: 'United States', postcode: '10003', lat: 40.7368, lng: -73.9898, contactName: 'Courio Lockers', phone: '+12125550100', isDefault: false, kind: 'other' },
];

export const addressById = (id: string) => addresses.find((a) => a.id === id);
