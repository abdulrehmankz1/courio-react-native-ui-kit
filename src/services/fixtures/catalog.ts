import type { Achievement, Contact, Country, Faq, Language, ParcelTemplate, ServiceItem, Vehicle } from '../types';
import { daysFromNow, usd } from './base';

export const services: ServiceItem[] = [
  { id: 'svc_courier', type: 'courier', title: 'Courier', subtitle: 'Same-city in under an hour', icon: 'Bike' },
  { id: 'svc_send', type: 'send', title: 'Send parcel', subtitle: 'Door to door, any city', icon: 'Package' },
  { id: 'svc_truck', type: 'truck', title: 'Truck', subtitle: 'Heavy and bulky loads', icon: 'Truck' },
  { id: 'svc_moving', type: 'moving', title: 'Moving', subtitle: 'Truck plus helpers', icon: 'Boxes', badge: '25% off' },
  { id: 'svc_intl', type: 'international', title: 'International', subtitle: 'UK, EU, UAE, Japan and more', icon: 'Globe' },
  { id: 'svc_car', type: 'car', title: 'Car', subtitle: 'Fragile and medium parcels', icon: 'Car' },
  { id: 'svc_ride', type: 'ride', title: 'Ride', subtitle: 'Go with your parcel', icon: 'Navigation' },
];

export const vehicles: Vehicle[] = [
  { id: 'veh_bike', type: 'bike', name: 'Bike', description: 'Documents and small boxes', capacityKg: 10, etaMin: 20, price: usd(14.85) },
  { id: 'veh_car', type: 'car', name: 'Car', description: 'Fragile items, 3 boxes', capacityKg: 40, etaMin: 24, price: usd(24.6) },
  { id: 'veh_van', type: 'van', name: 'Van', description: 'Furniture and bulk orders', capacityKg: 600, etaMin: 31, price: usd(68.9) },
  { id: 'veh_truck', type: 'truck', name: 'Truck', description: 'Home moves, heavy cargo', capacityKg: 3500, etaMin: 40, price: usd(184.5) },
];

export const faqs: Faq[] = [
  { id: 'fq1', category: 'Orders', question: 'How do I track my parcel?', answer: 'Open Orders and tap any active delivery to see the live map, courier position and ETA. You can also track without signing in from Track a parcel using the CR number.' },
  { id: 'fq2', category: 'Orders', question: 'Can I change the drop-off address after booking?', answer: 'Yes, until the parcel is picked up. After pickup, address changes within the same city are possible for a small re-route fee.' },
  { id: 'fq3', category: 'Orders', question: 'What can I not send with Courio?', answer: 'Cash, jewellery above {usd:3000}, weapons, flammable liquids, prescription medicines and live animals are not accepted.' },
  { id: 'fq4', category: 'Payments', question: 'Which payment methods are supported?', answer: 'Courio Wallet, Visa, Mastercard, Amex, Apple Pay, Google Pay, PayWallet, bank transfer and cash on delivery for same-city orders.' },
  { id: 'fq5', category: 'Payments', question: 'When will I get my refund?', answer: 'Wallet refunds are instant. Card refunds take 5–7 business days depending on your bank; Apple Pay, Google Pay and PayWallet refunds arrive within 24 hours.' },
  { id: 'fq6', category: 'Payments', question: 'Why was my card declined?', answer: 'Most declines come from online transactions being disabled on the card. Enable e-commerce payments in your bank app and try again.' },
  { id: 'fq7', category: 'Couriers', question: 'Are Courio couriers verified?', answer: 'Every courier passes an ID check, a license and background check and an in-person briefing before their first delivery.' },
  { id: 'fq8', category: 'Couriers', question: 'How do I tip my courier?', answer: 'After delivery, choose a tip amount on the rating screen. 100% of the tip goes to the courier.' },
  { id: 'fq9', category: 'International', question: 'Who pays customs duties?', answer: 'Duties and taxes are paid by the recipient unless you choose Duties Paid at checkout, in which case we show the estimate upfront.' },
  { id: 'fq10', category: 'International', question: 'How long does shipping to Europe take?', answer: 'Express parcels arrive in 3–5 business days, economy in 7–10 business days.' },
  { id: 'fq11', category: 'Account', question: 'How do I switch to a business account?', answer: 'Go to Profile, Account type, and choose Business. You can invite your team once your company details are verified.' },
  { id: 'fq12', category: 'Account', question: 'How do I delete my account?', answer: 'Settings, Delete account. Your wallet balance must be zero and there should be no active deliveries.' },
];

// One entry per table in src/i18n/strings.ts (a test keeps them in step); he and fa are RTL-ready but have no table yet.
export const languages: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', rtl: true },
];

export const countries: Country[] = [
  { code: 'US', name: 'United States', dialCode: '+1', flag: '🇺🇸', currency: 'USD' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧', currency: 'GBP' },
  { code: 'CA', name: 'Canada', dialCode: '+1', flag: '🇨🇦', currency: 'CAD' },
  { code: 'DE', name: 'Germany', dialCode: '+49', flag: '🇩🇪', currency: 'EUR' },
  { code: 'FR', name: 'France', dialCode: '+33', flag: '🇫🇷', currency: 'EUR' },
  { code: 'NL', name: 'Netherlands', dialCode: '+31', flag: '🇳🇱', currency: 'EUR' },
  { code: 'AE', name: 'United Arab Emirates', dialCode: '+971', flag: '🇦🇪', currency: 'AED' },
  { code: 'SG', name: 'Singapore', dialCode: '+65', flag: '🇸🇬', currency: 'SGD' },
  { code: 'JP', name: 'Japan', dialCode: '+81', flag: '🇯🇵', currency: 'JPY' },
  { code: 'KR', name: 'South Korea', dialCode: '+82', flag: '🇰🇷', currency: 'KRW' },
  { code: 'AU', name: 'Australia', dialCode: '+61', flag: '🇦🇺', currency: 'AUD' },
  { code: 'IN', name: 'India', dialCode: '+91', flag: '🇮🇳', currency: 'INR' },
  { code: 'PK', name: 'Pakistan', dialCode: '+92', flag: '🇵🇰', currency: 'PKR' },
  { code: 'BR', name: 'Brazil', dialCode: '+55', flag: '🇧🇷', currency: 'BRL' },
];

export const achievements: Achievement[] = [
  { id: 'ac_first', title: 'First drop', description: 'Completed your first delivery', icon: 'PackageCheck', unlocked: true, progress: 1, unlockedAt: daysFromNow(-410) },
  { id: 'ac_cities', title: 'City hopper', description: 'Sent parcels to 5 cities', icon: 'MapPinned', unlocked: true, progress: 1, unlockedAt: daysFromNow(-60) },
  { id: 'ac_global', title: 'Across borders', description: 'Sent 3 international parcels', icon: 'Globe', unlocked: false, progress: 0.67 },
  { id: 'ac_tipper', title: 'Generous', description: 'Tipped couriers 10 times', icon: 'HandHeart', unlocked: false, progress: 0.4 },
  { id: 'ac_streak', title: 'Weekly regular', description: 'Sent something 4 weeks in a row', icon: 'Flame', unlocked: true, progress: 1, unlockedAt: daysFromNow(-12) },
  { id: 'ac_green', title: 'Green route', description: '20 deliveries by bike', icon: 'Leaf', unlocked: false, progress: 0.85 },
  { id: 'ac_mover', title: 'Big move', description: 'Booked a moving truck', icon: 'Truck', unlocked: false, progress: 0 },
  { id: 'ac_referral', title: 'Connector', description: 'Invited 3 friends who sent a parcel', icon: 'Users', unlocked: false, progress: 0.33 },
];

export const contacts: Contact[] = [
  { id: 'ct_1', name: 'Amelia Brooks', phone: '+12125550134', initials: 'AB', city: 'New York', favourite: true },
  { id: 'ct_2', name: 'Bruno Costa', phone: '+12125550133', initials: 'BC', city: 'São Paulo', favourite: false },
  { id: 'ct_3', name: 'Chloé Martin', phone: '+12125550192', initials: 'CM', city: 'Paris', favourite: false },
  { id: 'ct_4', name: 'Daniel Okafor', phone: '+442079460188', initials: 'DO', city: 'London', favourite: false },
  { id: 'ct_5', name: 'Emre Yıldız', phone: '+12125550162', initials: 'EY', city: 'Istanbul', favourite: false },
  { id: 'ct_6', name: 'Haruto Sato', phone: '+12125550185', initials: 'HS', city: 'Tokyo', addressId: 'adr_tokyo', favourite: false },
  { id: 'ct_7', name: 'Jonah Whitfield', phone: '+14155550176', initials: 'JW', city: 'San Francisco', addressId: 'adr_books', favourite: true },
  { id: 'ct_8', name: 'Jonas Becker', phone: '+493023125012', initials: 'JB', city: 'Berlin', addressId: 'adr_berlin', favourite: false },
  { id: 'ct_9', name: 'Mariam Al-Hashimi', phone: '+12125550171', initials: 'MA', city: 'Dubai', addressId: 'adr_dubai', favourite: true },
  { id: 'ct_10', name: 'Nadia Haddad', phone: '+14165550193', initials: 'NH', city: 'Toronto', addressId: 'adr_mom', favourite: true },
  { id: 'ct_11', name: 'Olivia Nguyen', phone: '+61491570158', initials: 'ON', city: 'Sydney', favourite: false },
  { id: 'ct_12', name: 'Rafael Moreno de la Cruz', phone: '+12125550147', initials: 'RC', city: 'Madrid', favourite: false },
  { id: 'ct_13', name: 'Samir Haddad', phone: '+442079460117', initials: 'SH', city: 'London', addressId: 'adr_sam', favourite: true },
  { id: 'ct_14', name: 'Tan Wei Ling', phone: '+12125550152', initials: 'TL', city: 'Singapore', favourite: false },
  { id: 'ct_15', name: 'Zoe van der Berg', phone: '+12125550166', initials: 'ZB', city: 'Amsterdam', favourite: false },
];

export const templates: ParcelTemplate[] = [
  { id: 'tpl_1', name: 'Contracts to the studio', package: { size: 'S', weightKg: 0.5, description: 'Documents', fragile: false }, vehicle: 'bike', dropAddressId: 'adr_work', usedCount: 7 },
  { id: 'tpl_2', name: 'Ceramic samples', package: { size: 'M', weightKg: 2.4, description: 'Tiles, bubble-wrapped', fragile: true }, vehicle: 'car', usedCount: 12 },
  { id: 'tpl_3', name: 'Monthly box to Mom', package: { size: 'L', weightKg: 8, description: 'Books and winter clothes', fragile: false }, vehicle: 'van', dropAddressId: 'adr_mom', usedCount: 4 },
];
