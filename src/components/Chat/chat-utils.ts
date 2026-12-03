import { clockNow, formatDayLabel, localDateKey, MINUTE_MS, nowIso, type ChatMessage } from '@/services';

export type ChatItem = { type: 'day'; id: string; label: string } | { type: 'message'; id: string; message: ChatMessage; first: boolean; last: boolean };

const GROUP_GAP_MS = 5 * MINUTE_MS;

const dayKey = (iso: string) => localDateKey(iso);

const sameGroup = (a: ChatMessage, b: ChatMessage) => a.from === b.from && Math.abs(Date.parse(b.at) - Date.parse(a.at)) < GROUP_GAP_MS && dayKey(a.at) === dayKey(b.at);

export function buildChatItems(messages: readonly ChatMessage[], now: string = nowIso()): ChatItem[] {
  const items: ChatItem[] = [];
  messages.forEach((m, i) => {
    const prev = messages[i - 1];
    const next = messages[i + 1];
    if (!prev || dayKey(prev.at) !== dayKey(m.at)) items.push({ type: 'day', id: `day_${dayKey(m.at)}`, label: formatDayLabel(m.at, now) });
    items.push({ type: 'message', id: m.id, message: m, first: !prev || !sameGroup(prev, m), last: !next || !sameGroup(m, next) });
  });
  return items;
}

// Stamps a new message with the app clock, never before the last message.
export const nextMessageTime = (messages: readonly ChatMessage[], stepMs = 1_000, now = clockNow()) => {
  const last = messages[messages.length - 1];
  return new Date(Math.max(now, (last ? Date.parse(last.at) : now) + stepMs)).toISOString();
};
