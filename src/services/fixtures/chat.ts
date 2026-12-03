import type { ChatThread } from '../types';
import { ACTIVE_ORDER_ID } from './orders';
import { minutesFromNow } from './base';

const courierThread = `courier_${ACTIVE_ORDER_ID}`;

export const chatThreads: ChatThread[] = [
  {
    id: courierThread,
    title: 'Marco Rinaldi',
    subtitle: 'Your courier · CR-48213',
    participant: 'courier',
    courierId: 'cur_marco',
    orderId: ACTIVE_ORDER_ID,
    quickReplies: ['Okay, thanks!', 'Please call when outside', 'Leave it with the doorman', 'How far are you?'],
    messages: [
      { id: 'm1', threadId: courierThread, from: 'courier', text: 'Hi Leila! Picked up your parcel from Greene St.', at: minutesFromNow(-21), status: 'read' },
      { id: 'm2', threadId: courierThread, from: 'me', text: 'Great, thank you. Is the box sealed?', at: minutesFromNow(-20), status: 'read' },
      { id: 'm3', threadId: courierThread, from: 'courier', text: 'Yes, sealed with the Courio tag. Photo is in the app.', at: minutesFromNow(-19), status: 'read' },
      { id: 'm4', threadId: courierThread, from: 'courier', text: 'Bit of traffic on the bridge, about 15 minutes now.', at: minutesFromNow(-4), status: 'read' },
      { id: 'm5', threadId: courierThread, from: 'me', text: 'No rush. Buzz 5C, or leave it with the doorman.', at: minutesFromNow(-3), status: 'delivered' },
    ],
  },
  {
    id: 'support',
    title: 'Courio Support',
    subtitle: 'Usually replies in 2 min',
    participant: 'support',
    quickReplies: ['Track my order', 'Refund status', 'Change address', 'Talk to an agent'],
    messages: [
      { id: 's1', threadId: 'support', from: 'support', text: 'Hi Leila, this is Noah from Courio Support. How can I help today?', at: minutesFromNow(-2), status: 'read' },
    ],
  },
];
