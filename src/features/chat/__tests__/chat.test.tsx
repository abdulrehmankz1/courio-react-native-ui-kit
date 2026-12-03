import { act, fireEvent, waitFor } from '@testing-library/react-native';

import { renderRoute, resetAppState, screen } from '@/test-utils/router';

import { replyFor } from '../replies';

describe('replyFor', () => {
  test('courier answers distance questions with the live ETA', () => {
    expect(replyFor('How far are you?', { participant: 'courier', etaMinutes: 9 })).toContain('About 9 min away');
  });

  test('support answers tracking questions with order context', () => {
    const reply = replyFor('Track my order', { participant: 'support', orderCode: 'CR-48213', courierName: 'Marco', etaTime: '10:44 AM' });
    expect(reply).toContain('CR-48213');
    expect(reply).toContain('Marco');
  });

  test('falls back to a persona reply', () => {
    expect(replyFor('zzz', { participant: 'courier' })).toBe('Noted! I’ll keep you posted.');
  });
});

describe('chat flow', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    resetAppState();
    jest.useRealTimers();
  });

  test('a quick reply is sent, read, answered after a typing indicator', async () => {
    await renderRoute('/chat/ord_48213', { settle: 3000 });
    await fireEvent.press(await screen.findByText('How far are you?'));
    await act(async () => {
      await jest.advanceTimersByTimeAsync(1200);
    });
    expect(screen.getByText('Marco is typing')).toBeTruthy();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(2000);
    });
    await waitFor(() => expect(screen.getByText(/min away/)).toBeTruthy());
  });

  test('falls back to a local thread when an order has no conversation yet', async () => {
    await renderRoute('/chat/ord_48102', { scheme: 'dark', preset: 'forest', settle: 3000 });
    expect((await screen.findAllByText('Elena Kowalski')).length).toBeGreaterThan(0);
  });
});
