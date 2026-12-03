import { formatDayLabel, type ChatMessage } from '@/services';
import { fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';

import { buildChatItems, nextMessageTime } from '../chat-utils';
import { ChatComposer } from '../ChatComposer';
import { QuickReplies } from '../QuickReplies';

const msg = (id: string, from: ChatMessage['from'], at: string): ChatMessage => ({ id, threadId: 't', from, text: id, at, status: 'read' });

describe('buildChatItems', () => {
  test('groups consecutive messages from the same author and inserts day separators', () => {
    const items = buildChatItems([
      msg('a', 'courier', '2026-12-01T20:00:00Z'),
      msg('b', 'me', '2026-12-02T15:00:00Z'),
      msg('c', 'me', '2026-12-02T15:01:00Z'),
      msg('d', 'me', '2026-12-02T15:20:00Z'),
      msg('e', 'courier', '2026-12-02T15:21:00Z'),
    ]);
    expect(items.filter((i) => i.type === 'day').map((i) => (i.type === 'day' ? i.label : ''))).toEqual(['Yesterday', 'Today']);
    const flags = items.flatMap((i) => (i.type === 'message' ? [[i.id, i.first, i.last]] : []));
    expect(flags).toEqual([
      ['a', true, true],
      ['b', true, false],
      ['c', false, true],
      ['d', true, true],
      ['e', true, true],
    ]);
  });

  test('splits days at local midnight in the device zone, not a fixed offset', () => {
    // Jest runs in New York: 04:30Z is 23:30 on 2 Dec, 05:30Z is 00:30 on 3 Dec.
    const items = buildChatItems([msg('a', 'me', '2026-12-03T04:30:00Z'), msg('b', 'me', '2026-12-03T05:30:00Z')], '2026-12-03T12:00:00Z');
    expect(items.filter((i) => i.type === 'day').map((i) => i.id)).toEqual(['day_2026-12-02', 'day_2026-12-03']);
  });

  test('labels older days with a weekday', () => {
    expect(formatDayLabel('2026-11-28T15:00:00Z')).toBe('Sat, 28 Nov');
  });

  test('stamps new messages with the device time, never before the last message', () => {
    const last = [msg('a', 'me', '2026-12-02T15:00:00.000Z')];
    expect(nextMessageTime(last, 1000, Date.parse('2026-12-03T00:15:00.000Z'))).toBe('2026-12-03T00:15:00.000Z');
    expect(nextMessageTime(last, 30_000, Date.parse('2026-12-01T00:00:00.000Z'))).toBe('2026-12-02T15:00:30.000Z');
  });
});

describe('ChatComposer', () => {
  afterEach(resetAppState);

  test('sends trimmed text and clears the field', async () => {
    const onSend = jest.fn();
    await renderWithProviders(<ChatComposer onSend={onSend} />);
    const send = screen.getByLabelText('Send message');
    await fireEvent.press(send);
    expect(onSend).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText('Message'), '  Buzz 5C please  ');
    await fireEvent.press(screen.getByLabelText('Send message'));
    expect(onSend).toHaveBeenCalledWith('Buzz 5C please');
    expect(screen.getByLabelText('Message').props.value).toBe('');
  });
});

describe('QuickReplies', () => {
  afterEach(resetAppState);

  test('sends the picked reply', async () => {
    const onPick = jest.fn();
    await renderWithProviders(<QuickReplies replies={['How far are you?', 'Okay, thanks!']} onPick={onPick} />, { scheme: 'dark', preset: 'mono' });
    await fireEvent.press(screen.getByText('Okay, thanks!'));
    expect(onPick).toHaveBeenCalledWith('Okay, thanks!');
  });
});
