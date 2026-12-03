import type { Promo } from '../types';
import { daysFromNow } from './base';

export const promos: Promo[] = [
  { id: 'pr_first', title: 'Same-day, door to door', subtitle: 'Your first city delivery is on us, up to {usd:12}.', code: 'HELLOCOURIO', discountLabel: '{usd:12} off', validUntil: daysFromNow(30), tone: 'peach', service: 'courier', terms: ['New accounts only.', 'Applies to the first same-city delivery.', 'Cannot be combined with other offers.'] },
  { id: 'pr_locker', title: 'Collect it on your way home', subtitle: 'Choose a Courio locker at checkout and pay 15% less.', code: 'LOCKER15', discountLabel: '15% off', validUntil: daysFromNow(21), tone: 'success', service: 'send', terms: ['Valid when the drop-off is a Courio locker.', 'Parcels up to 20 kg.', 'Pick up within 72 hours.'] },
  { id: 'pr_intl', title: 'UK and EU from {usd:18.40}', subtitle: 'Express to London, Berlin or Paris in 3–5 days.', code: 'ABROAD12', discountLabel: '12% off', validUntil: daysFromNow(12), tone: 'ink', service: 'international', terms: ['Parcels up to 5 kg.', 'Customs duties are charged separately.', 'Destinations: UK, Germany, France, Netherlands.'] },
  { id: 'pr_plus', title: 'Courio Plus, free for a month', subtitle: 'Zero service fees and priority couriers.', code: 'PLUS30', discountLabel: '1 month free', validUntil: daysFromNow(9), tone: 'primary', terms: ['Auto-renews at {usd:7.99}/month unless cancelled.', 'One trial per account.'] },
  { id: 'pr_move25', title: 'Weekend truck bookings', subtitle: 'A truck and two helpers, booked in minutes.', code: 'MOVE25', discountLabel: '25% off moves', validUntil: daysFromNow(5), tone: 'peach', service: 'moving', terms: ['Valid on truck and moving bookings only.', 'Maximum discount {usd:60} per booking.', 'Saturdays and Sundays until the expiry date.'] },
];
