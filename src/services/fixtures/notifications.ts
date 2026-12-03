import type { AppNotification } from '../types';
import { daysFromNow, hoursFromNow, minutesFromNow } from './base';

export const notifications: AppNotification[] = [
  { id: 'n1', kind: 'order', title: 'Marco is 14 min away', body: 'CR-48213 is crossing the Williamsburg Bridge. Keep your phone nearby for the code.', at: minutesFromNow(-4), read: false, orderId: 'ord_48213' },
  { id: 'n2', kind: 'order', title: 'Looking for a courier', body: 'We are matching CR-48190 with the nearest car in Williamsburg.', at: minutesFromNow(-3), read: false, orderId: 'ord_48190' },
  { id: 'n3', kind: 'wallet', title: 'Cashback credited', body: '{usd:4.15} cashback from your San Francisco delivery landed in Courio Wallet.', at: hoursFromNow(-3), read: false },
  { id: 'n4', kind: 'order', title: 'Out for delivery in London', body: 'Elena is delivering your gift box to Hackney this afternoon.', at: hoursFromNow(-5), read: true, orderId: 'ord_48102' },
  { id: 'n5', kind: 'promo', title: '25% off weekend moves', body: 'Use MOVE25 on truck bookings this Saturday and Sunday.', at: hoursFromNow(-9), read: true },
  { id: 'n6', kind: 'system', title: 'New sign-in on a tablet', body: 'Signed in from Jersey City. Not you? Review devices in Security.', at: daysFromNow(-1), read: true },
  { id: 'n7', kind: 'order', title: 'Delivered to your door', body: 'CR-48151 arrived in 33 minutes. Rate Aisha?', at: minutesFromNow(-95), read: true, orderId: 'ord_48151' },
  { id: 'n8', kind: 'wallet', title: 'Top up successful', body: '{usd:150} added via Apple Pay. New balance {usd:1255.05}.', at: daysFromNow(-3), read: true },
  { id: 'n9', kind: 'promo', title: 'Send abroad for less', body: 'International parcels to the UK and EU now start at {usd:18.40}.', at: daysFromNow(-4), read: true },
  { id: 'n10', kind: 'system', title: 'Courio 1.0 is here', body: 'Multi-stop delivery and smart lockers are live in New York.', at: daysFromNow(-6), read: true },
];
