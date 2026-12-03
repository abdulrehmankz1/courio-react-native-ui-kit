import { Laptop, Smartphone, Tablet, type LucideIcon } from 'lucide-react-native';

import type { Palette } from '@/illustrations/palette';

export type Device = { id: string; name: string; place: string; seen: string; icon: LucideIcon; current?: boolean };

export const initialDevices: Device[] = [
  { id: 'dv_1', name: 'Android phone', place: 'New York, US', seen: 'This device', icon: Smartphone, current: true },
  { id: 'dv_2', name: 'Laptop, web browser', place: 'Brooklyn, US', seen: '2 hours ago', icon: Laptop },
  { id: 'dv_3', name: 'Tablet', place: 'Toronto, CA', seen: 'Yesterday', icon: Tablet },
];

export type AppIconOption = { id: string; label: string; background: readonly [string, string]; mark: Partial<Palette> };

const whiteMark: Partial<Palette> = { primary: '#E8550A', primaryDeep: '#FFD9BF', primaryLight: '#FFFFFF', primaryMuted: '#FFE7D6', primarySoft: '#FF6A1A' };

export const appIcons: readonly AppIconOption[] = [
  { id: 'classic', label: 'Classic', background: ['#FFF4EC', '#FFD9BF'], mark: {} },
  { id: 'sunrise', label: 'Sunrise', background: ['#FF9552', '#E8550A'], mark: whiteMark },
  { id: 'midnight', label: 'Midnight', background: ['#2C2621', '#16130F'], mark: {} },
  { id: 'paper', label: 'Paper', background: ['#FFFFFF', '#F2EDE8'], mark: {} },
  { id: 'forest', label: 'Forest', background: ['#2FAE84', '#13795B'], mark: { ...whiteMark, primary: '#13795B', primarySoft: '#2FAE84', primaryMuted: '#CDEFE2', primaryDeep: '#D8F3E8' } },
  { id: 'ocean', label: 'Ocean', background: ['#4D8BFF', '#1F6BFF'], mark: { ...whiteMark, primary: '#1F6BFF', primarySoft: '#4D8BFF', primaryMuted: '#D6E4FF', primaryDeep: '#DCE8FF' } },
];

export type NotificationKey = 'orderUpdates' | 'courierNearby' | 'delays' | 'receipts' | 'walletActivity' | 'offers' | 'news' | 'push' | 'email' | 'sms';

export const notificationGroups: readonly { title: string; footer?: string; items: readonly { key: NotificationKey; title: string; subtitle?: string }[] }[] = [
  {
    title: 'Deliveries',
    items: [
      { key: 'orderUpdates', title: 'Order status', subtitle: 'Picked up, in transit, delivered' },
      { key: 'courierNearby', title: 'Courier nearby', subtitle: 'When your courier is a few minutes away' },
      { key: 'delays', title: 'Delays and changes', subtitle: 'Anything that moves your delivery time' },
    ],
  },
  {
    title: 'Money',
    items: [
      { key: 'receipts', title: 'Receipts and invoices' },
      { key: 'walletActivity', title: 'Wallet activity', subtitle: 'Top-ups, refunds and cashback' },
    ],
  },
  {
    title: 'From Courio',
    footer: 'We send at most two a month.',
    items: [
      { key: 'offers', title: 'Offers and credits' },
      { key: 'news', title: 'Product news' },
    ],
  },
  {
    title: 'Channels',
    items: [
      { key: 'push', title: 'Push notifications' },
      { key: 'email', title: 'Email' },
      { key: 'sms', title: 'Text messages', subtitle: 'Only for delivery codes' },
    ],
  },
];
