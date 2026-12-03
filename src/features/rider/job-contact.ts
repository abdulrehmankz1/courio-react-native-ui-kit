import { router } from 'expo-router';

import { toast } from '@/design-system';

export type JobContact = { call: () => void; message: () => void; report: () => void };

// Rider-side shortcuts into the shared call, chat and report screens for the job's order.
export function jobContact(orderId: string | undefined): JobContact {
  const missing = () => toast.info('No order linked', 'This job has no customer order to contact.');
  if (!orderId) return { call: missing, message: missing, report: missing };
  return {
    call: () => router.push({ pathname: '/call/[id]', params: { id: orderId, party: 'customer' } }),
    message: () => router.push({ pathname: '/chat/[id]', params: { id: orderId } }),
    report: () => router.push({ pathname: '/report/[id]', params: { id: orderId } }),
  };
}
