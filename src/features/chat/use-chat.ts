import { useEffect, useMemo, useRef, useState } from 'react';

import { feedback } from '@/audio';
import { nextMessageTime } from '@/components';
import { ACTIVE_ORDER_ID, formatTime, getChat, minutesAfter, getTracking, isServiceError, sendChatMessage, useService, type ChatAttachment, type ChatMessage, type ChatThread, type Tracking } from '@/services';
import { useAuthStore } from '@/store';

import { isLive } from '../orders/order-rules';
import { tripSnapshot } from '../tracking/hooks/use-live-progress';
import { replyFor, type ReplyContext } from './replies';

export type LoadedChat = { thread: ChatThread; local: boolean; tracking?: Tracking; context: ReplyContext };

// The courier answers from the live trip, not from the snapshot taken when the chat opened.
export function liveReplyContext(context: ReplyContext, tracking?: Tracking, now = Date.now()): ReplyContext {
  if (!tracking || !tracking.courier || !isLive(tracking.order.status)) return context;
  const trip = tripSnapshot(tracking.order.id, tracking.progress, tracking.etaMinutes, now);
  return { ...context, etaMinutes: trip.etaMinutes, etaTime: formatTime(minutesAfter(trip.etaMinutes, now)), arrived: trip.arrived };
}

const COURIER_REPLIES = ['How far are you?', 'Please call when outside', 'Leave it with the doorman', 'Okay, thanks!'];

const safeTracking = (id: string) => getTracking(id).catch(() => undefined);

export async function loadChat(id: string): Promise<LoadedChat> {
  let thread: ChatThread;
  let local = false;
  try {
    thread = await getChat(id);
  } catch (e) {
    if (!isServiceError(e) || e.code !== 'not_found' || id === 'support') throw e;
    const t = await getTracking(id);
    if (!t.courier) throw e;
    local = true;
    thread = {
      id: `local_${id}`,
      title: t.courier.name,
      subtitle: `Your courier · ${t.order.code}`,
      participant: 'courier',
      courierId: t.courier.id,
      orderId: t.order.id,
      quickReplies: COURIER_REPLIES,
      messages: [],
    };
  }
  // Live order details only reach a signed-in, unlocked session.
  const tracking = useAuthStore.getState().status === 'signedIn' ? await safeTracking(thread.orderId ?? ACTIVE_ORDER_ID) : undefined;
  const context: ReplyContext = {
    participant: thread.participant,
    courierName: tracking?.courier?.name.split(' ')[0],
    orderCode: tracking?.order.code,
    etaMinutes: tracking?.etaMinutes,
    etaTime: tracking ? formatTime(tracking.order.eta) : undefined,
  };
  return { thread, local, tracking, context };
}

const READ_MS = 700;
const TYPING_MS = 1600;

export function useChat(id: string) {
  const state = useService(() => loadChat(id), [id]);
  const [sent, setSent] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const alive = useRef(true);
  const data = state.data;

  useEffect(() => {
    const pending = timers.current;
    alive.current = true;
    return () => {
      alive.current = false;
      pending.forEach(clearTimeout);
    };
  }, []);

  const messages = useMemo(() => [...(data?.thread.messages ?? []), ...sent], [data, sent]);

  const update = (msgId: string, patch: Partial<ChatMessage>) => setSent((list) => list.map((m) => (m.id === msgId ? { ...m, ...patch } : m)));
  const later = (fn: () => void, ms: number) => {
    if (alive.current) timers.current.push(setTimeout(fn, ms));
  };

  const send = (text: string, attachment?: ChatAttachment) => {
    if (!data) return;
    const { thread, local, tracking } = data;
    const context = liveReplyContext(data.context, tracking);
    const msg: ChatMessage = { id: `local_${Date.now()}`, threadId: thread.id, from: 'me', text, at: nextMessageTime(messages), status: 'sending', ...(attachment ? { attachment } : {}) };
    setSent((list) => [...list, msg]);
    const delivered = local ? Promise.resolve() : sendChatMessage(thread.id, text).then(() => undefined);
    delivered.then(
      () => {
        if (!alive.current) return;
        update(msg.id, { status: 'delivered' });
        feedback.messageSent();
        later(() => {
          update(msg.id, { status: 'read' });
          setTyping(true);
        }, READ_MS);
        later(() => {
          setTyping(false);
          const reply: ChatMessage = { id: `reply_${Date.now()}`, threadId: thread.id, from: thread.participant, text: replyFor(text, context), at: nextMessageTime([msg]), status: 'read' };
          setSent((list) => [...list, reply]);
          feedback.messageReceived();
        }, READ_MS + TYPING_MS);
      },
      () => update(msg.id, { status: 'sent' }),
    );
  };

  return { state, messages, typing, send };
}
