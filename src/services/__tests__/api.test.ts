import {
  ACTIVE_ORDER_ID,
  ACTIVE_STATUSES,
  applyCoupon,
  CANCELLED_STATUSES,
  COMPLETED_STATUSES,
  computeQuote,
  couponDiscount,
  getActiveOrder,
  getChat,
  getContacts,
  getNotifications,
  getOrder,
  getOrders,
  getTracking,
  getVehicles,
  isServiceError,
  markNotificationsRead,
  searchAll,
  sendChatMessage,
  ServiceError,
} from '@/services';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

async function settle<T>(promise: Promise<T>): Promise<T> {
  const result = promise.then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  );
  await jest.advanceTimersByTimeAsync(1000);
  const r = await result;
  if (!r.ok) throw r.error;
  return r.value;
}

describe('latency', () => {
  it('resolves only after the simulated 450–900 ms network delay', async () => {
    const spy = jest.fn();
    getOrders().then(spy);
    await jest.advanceTimersByTimeAsync(449);
    expect(spy).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(451);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe('orders and tracking', () => {
  it('filters orders by status group', async () => {
    const [active, completed, cancelled, all] = await settle(Promise.all([getOrders('active'), getOrders('completed'), getOrders('cancelled'), getOrders()]));
    expect(active.every((o) => ACTIVE_STATUSES.includes(o.status))).toBe(true);
    expect(completed.every((o) => COMPLETED_STATUSES.includes(o.status))).toBe(true);
    expect(cancelled.every((o) => CANCELLED_STATUSES.includes(o.status))).toBe(true);
    expect(active.length + completed.length + cancelled.length).toBe(all.length);
    expect(active.length).toBeGreaterThan(0);
  });

  it('finds an order by id or tracking code and returns a defensive copy', async () => {
    const byId = await settle(getOrder(ACTIVE_ORDER_ID));
    const byCode = await settle(getOrder(byId.code));
    expect(byCode.id).toBe(ACTIVE_ORDER_ID);
    byId.status = 'cancelled';
    expect((await settle(getOrder(ACTIVE_ORDER_ID))).status).toBe('in_transit');
  });

  it('throws a typed not_found error for unknown ids', async () => {
    const error = await settle(getOrder('ord_missing')).catch((e: unknown) => e);
    expect(isServiceError(error)).toBe(true);
    expect(error).toBeInstanceOf(ServiceError);
    expect((error as ServiceError).code).toBe('not_found');
  });

  it('exposes the active order and derives tracking progress', async () => {
    const active = await settle(getActiveOrder());
    expect(active?.id).toBe(ACTIVE_ORDER_ID);
    const tracking = await settle(getTracking(ACTIVE_ORDER_ID));
    expect(tracking.progress).toBeCloseTo(0.62);
    expect(tracking.courier?.id).toBe(active?.courierId);
    expect(tracking.etaMinutes).toBeGreaterThanOrEqual(0);
    expect(tracking.distanceLeftKm).toBeCloseTo(Math.round(active!.distanceKm * 0.38 * 10) / 10);
  });
});

describe('chat and notifications', () => {
  it('resolves the courier thread from an order id and appends sent messages', async () => {
    const thread = await settle(getChat(ACTIVE_ORDER_ID));
    const before = thread.messages.length;
    const message = await settle(sendChatMessage(thread.id, '  On my way down  '));
    expect(message).toMatchObject({ from: 'me', text: 'On my way down', status: 'sent', threadId: thread.id });
    expect((await settle(getChat(thread.id))).messages).toHaveLength(before + 1);
  });

  it('rejects empty messages', async () => {
    const thread = await settle(getChat('support'));
    await expect(sendChatMessage(thread.id, '   ')).rejects.toMatchObject({ code: 'invalid' });
  });

  it('marks notifications read across calls', async () => {
    const list = await settle(getNotifications());
    const unread = list.filter((n) => !n.read).map((n) => n.id);
    expect(unread.length).toBeGreaterThan(0);
    await settle(markNotificationsRead(unread));
    expect((await settle(getNotifications())).every((n) => n.read)).toBe(true);
  });
});

describe('quotes and coupons', () => {
  const input = { vehicle: 'bike', distanceKm: 6, weightKg: 2 } as const;

  it('sums price lines into the total', () => {
    const q = computeQuote(input);
    const sum = q.lines.reduce((t, l) => t + l.amount.amount, 0);
    expect(q.total.amount).toBeCloseTo(Math.round(sum * 100) / 100, 2);
    expect(q.lines.map((l) => l.id)).toEqual(['base', 'distance', 'weight', 'service']);
    expect(q.etaMin).toBeGreaterThan(8);
  });

  it('adds express, insurance and a case-insensitive coupon discount', () => {
    const plain = computeQuote(input);
    const full = computeQuote({ ...input, express: true, insurance: true, coupon: ' move25 ' });
    expect(full.lines.map((l) => l.id)).toEqual(['base', 'distance', 'weight', 'service', 'express', 'insurance', 'discount']);
    const discount = full.lines.find((l) => l.id === 'discount')!.amount.amount;
    expect(discount).toBeLessThan(0);
    expect(full.total.amount).toBeGreaterThan(plain.total.amount + discount);
  });

  it('ignores unknown coupons and prices international legs higher', () => {
    expect(computeQuote({ ...input, coupon: 'NOPE' }).lines.some((l) => l.id === 'discount')).toBe(false);
    expect(computeQuote({ ...input, international: true }).total.amount).toBeGreaterThan(computeQuote(input).total.amount);
  });

  it('caps a fixed-value code at its advertised amount', () => {
    const big = computeQuote({ vehicle: 'van', distanceKm: 20, weightKg: 40, coupon: 'HELLOCOURIO' });
    expect(big.lines.find((l) => l.id === 'discount')!.amount.amount).toBe(-12);
    const small = computeQuote({ ...input, coupon: 'HELLOCOURIO' });
    expect(small.total.amount).toBeGreaterThanOrEqual(0);
    expect(couponDiscount('hellocourio', 30, 'USD')).toBe(12);
    expect(couponDiscount('NOPE', 30, 'USD')).toBe(0);
  });

  it('validates coupons', async () => {
    await expect(settle(applyCoupon('hellocourio'))).resolves.toEqual({ code: 'HELLOCOURIO', percent: 1 });
    await expect(settle(applyCoupon('EXPIRED'))).rejects.toMatchObject({ code: 'invalid' });
  });

  it('filters vehicles by capacity and scales price by distance', async () => {
    const all = await settle(getVehicles());
    const heavy = await settle(getVehicles({ weightKg: 200 }));
    expect(heavy.length).toBeLessThan(all.length);
    expect(heavy.every((v) => v.capacityKg >= 200)).toBe(true);
    const far = await settle(getVehicles({ distanceKm: 32 }));
    expect(far[0].price.amount).toBeGreaterThan(all[0].price.amount);
  });
});

describe('search and catalogue', () => {
  it('returns nothing for a blank query and matches across entities', async () => {
    const empty = await settle(searchAll('   '));
    expect(Object.values(empty).every((list) => list.length === 0)).toBe(true);
    const hit = await settle(searchAll('cr-48213'));
    expect(hit.orders.map((o) => o.id)).toContain(ACTIVE_ORDER_ID);
  });

  it('sorts contacts alphabetically', async () => {
    const names = (await settle(getContacts())).map((c) => c.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});
