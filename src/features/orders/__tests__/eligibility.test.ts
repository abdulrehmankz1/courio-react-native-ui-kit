import type { Order } from '@/services';
import { orders } from '@/services/fixtures/orders';

import { blockedReason, canDo, caseNumber } from '../order-rules';

const byId = (id: string) => orders.find((o) => o.id === id) as Order;

describe('deep-link eligibility', () => {
  test('returns, claims, rates and tips need a finished order', () => {
    const live = byId('ord_48213');
    expect(canDo('return', live)).toBe(false);
    expect(canDo('claim', live)).toBe(false);
    expect(canDo('rate', live)).toBe(false);
    expect(canDo('tip', live)).toBe(false);
    expect(blockedReason('return', live)).toContain('CR-48213');
  });

  test('a delivered order that is already rated can be returned and tipped, not rated again', () => {
    const rated = byId('ord_47988');
    expect(canDo('return', rated)).toBe(true);
    expect(canDo('claim', rated)).toBe(true);
    expect(canDo('tip', rated)).toBe(true);
    expect(canDo('rate', rated)).toBe(false);
    expect(blockedReason('rate', rated)).toMatch(/already rated/);
  });

  test('returned orders can still be claimed', () => {
    const returned = byId('ord_47533');
    expect(canDo('claim', returned)).toBe(true);
    expect(canDo('return', returned)).toBe(false);
  });
});

test('case numbers come from the order and the minute', () => {
  const order = byId('ord_47988');
  const at = Date.parse('2026-12-02T10:15:00Z');
  expect(caseNumber(order, at)).toMatch(/^CS-47988-\d{4}$/);
  expect(caseNumber(order, at)).not.toBe(caseNumber(order, at + 60_000));
});
