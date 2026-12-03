import { act, renderHook } from '@testing-library/react-native';

import { useProgressiveSteps } from '@/components';
import { NOW, type Order } from '@/services';
import { orders } from '@/services/fixtures/orders';
import { usePreferencesStore } from '@/store';

import { orderActions } from '../order-actions';
import { blockedReason, canCancel, canDo, cancellationFee, filterOf, isLive, timelineSteps } from '../order-rules';
import { DELIVERY_WINDOWS, isWindowOpen, upcomingDays, windowStartIso } from '../schedule';
import { claimSchemaFor, instructionsSchema, normalizeTrackingNumber, trackingSchema } from '../schemas';
import { applyPatch, useOrderActivityStore } from '../store';

const byId = (id: string) => orders.find((o) => o.id === id) as Order;

describe('order rules', () => {
  test('filters map statuses to the three tabs', () => {
    expect(filterOf('in_transit')).toBe('active');
    expect(filterOf('scheduled')).toBe('active');
    expect(filterOf('returned')).toBe('completed');
    expect(filterOf('cancelled')).toBe('cancelled');
  });

  test('only assigned orders carry a cancellation fee', () => {
    expect(cancellationFee(byId('ord_48190'))).toBeNull();
    const assigned = { ...byId('ord_48190'), status: 'assigned' as const };
    const fee = cancellationFee(assigned);
    expect(fee?.currency).toBe('USD');
    expect(fee?.amount).toBeGreaterThanOrEqual(2);
  });

  test('cancellable and live states', () => {
    expect(canCancel(byId('ord_48190'))).toBe(true);
    expect(canCancel(byId('ord_48213'))).toBe(false);
    expect(isLive('out_for_delivery')).toBe(true);
    expect(isLive('finding')).toBe(false);
  });

  test('cancelled timelines end with a cancelled step and no pending steps', () => {
    const steps = timelineSteps(byId('ord_47604'));
    expect(steps.map((s) => s.title)).toEqual(['Order placed', 'Cancelled']);
    expect(steps.every((s) => s.done)).toBe(true);
    expect(steps[1].description).toBe('Booked by mistake');
  });

  test('delivered timelines are fully done', () => {
    expect(timelineSteps(byId('ord_47988')).every((s) => s.done)).toBe(true);
  });

  test('actions follow the order state', () => {
    const keys = (id: string) => orderActions(byId(id)).map((a) => a.key);
    expect(keys('ord_48190')).toEqual(expect.arrayContaining(['instructions', 'reschedule', 'cancel', 'report']));
    expect(keys('ord_47988')).toEqual(expect.arrayContaining(['return', 'claim', 'report']));
    expect(keys('ord_47988')).not.toContain('cancel');
    expect(orderActions(byId('ord_48213'), { receipt: true }).map((a) => a.key)).toContain('receipt');
    expect(keys('ord_48213')).not.toContain('reschedule');
  });

  test('past windows and parcels already with the courier cannot be rescheduled', () => {
    const [today] = upcomingDays(2);
    const morning = DELIVERY_WINDOWS.find((w) => w.id === 'w08')!;
    const evening = DELIVERY_WINDOWS.find((w) => w.id === 'w17')!;
    expect(isWindowOpen(today, morning)).toBe(false);
    expect(isWindowOpen(today, evening)).toBe(true);
    expect(canDo('reschedule', byId('ord_48213'))).toBe(false);
    expect(blockedReason('reschedule', byId('ord_48213'))).toMatch(/already with the courier/);
  });
});

describe('activity store', () => {
  afterEach(() => useOrderActivityStore.getState().reset());

  test('patches merge and apply to orders', () => {
    const { patch } = useOrderActivityStore.getState();
    patch('ord_48213', { status: 'delivered' });
    patch('ord_48213', { rating: 5 });
    const patched = applyPatch(byId('ord_48213'), useOrderActivityStore.getState().patches);
    expect(patched).toMatchObject({ status: 'delivered', rating: 5, code: 'CR-48213' });
    expect(applyPatch(byId('ord_47988'), useOrderActivityStore.getState().patches)).toBe(byId('ord_47988'));
  });
});

describe('schedule', () => {
  test('lists seven days starting today', () => {
    const days = upcomingDays(7);
    expect(days).toHaveLength(7);
    expect(days[0].label).toBe('Today');
    expect(days[1].label).toBe('Tomorrow');
    expect(days[2].label).toBe('Fri, 4 Dec');
  });

  test('closes windows that start within the next hour', () => {
    const [today, tomorrow] = upcomingDays(2, NOW);
    expect(isWindowOpen(today, DELIVERY_WINDOWS[0])).toBe(false);
    expect(isWindowOpen(today, DELIVERY_WINDOWS[1])).toBe(false);
    expect(isWindowOpen(today, DELIVERY_WINDOWS[2])).toBe(true);
    expect(DELIVERY_WINDOWS.every((w) => isWindowOpen(tomorrow, w))).toBe(true);
    expect(windowStartIso(tomorrow, DELIVERY_WINDOWS[1])).toBe('2026-12-03T15:00:00.000Z');
  });
});

describe('schemas', () => {
  test.each(['CR-48213', 'cr48213', '48213', 'CR 48213'])('accepts tracking number %s', (code) => {
    expect(trackingSchema.safeParse({ code }).success).toBe(true);
    expect(normalizeTrackingNumber(code)).toBe('CR-48213');
  });

  test.each(['', 'CR-4821', 'AB-48213', 'CR-482130'])('rejects tracking number "%s"', (code) => {
    expect(trackingSchema.safeParse({ code }).success).toBe(false);
  });

  test('instructions validate gate codes and note length', () => {
    const base = { preference: 'door' as const, gateCode: '4521#', note: '', ringBell: true, remember: false };
    expect(instructionsSchema.safeParse(base).success).toBe(true);
    expect(instructionsSchema.safeParse({ ...base, gateCode: '12 34' }).success).toBe(false);
    expect(instructionsSchema.safeParse({ ...base, note: 'x'.repeat(201) }).success).toBe(false);
  });

  test('claims need a value, a description and photos unless lost', () => {
    const base = { kind: 'damaged' as const, value: '80', description: 'The box was crushed and two plates cracked.', photos: 1 };
    const claimSchema = claimSchemaFor({ amount: 100, currency: 'USD' });
    expect(claimSchema.safeParse(base).success).toBe(true);
    const noPhotos = claimSchema.safeParse({ ...base, photos: 0 });
    expect(noPhotos.success).toBe(false);
    expect(noPhotos.error?.issues[0].path).toEqual(['photos']);
    expect(claimSchema.safeParse({ ...base, kind: 'lost', photos: 0 }).success).toBe(true);
    expect(claimSchema.safeParse({ ...base, value: '0' }).success).toBe(false);
    expect(claimSchema.safeParse({ ...base, description: 'Broken' }).success).toBe(false);
    const over = claimSchema.safeParse({ ...base, value: '999999.12' });
    expect(over.error?.issues[0].message).toBe('Your cover pays up to $100. For more, chat with support.');
  });
});

describe('useProgressiveSteps', () => {
  const steps = [
    { id: 'a', title: 'A', done: true },
    { id: 'b', title: 'B', done: true },
    { id: 'c', title: 'C', done: false },
  ];

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    usePreferencesStore.setState({ motion: 'system' });
    jest.useRealTimers();
  });

  test('reveals completed steps one by one', async () => {
    usePreferencesStore.setState({ motion: 'full' });
    const { result } = await renderHook(() => useProgressiveSteps(steps));
    expect(result.current.filter((s) => s.done)).toHaveLength(0);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(400);
    });
    expect(result.current.filter((s) => s.done)).toHaveLength(1);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(600);
    });
    expect(result.current.map((s) => s.done)).toEqual([true, true, false]);
  });

  test('shows everything at once with reduced motion', async () => {
    usePreferencesStore.setState({ motion: 'reduced' });
    const { result } = await renderHook(() => useProgressiveSteps(steps));
    expect(result.current.map((s) => s.done)).toEqual([true, true, false]);
  });
});
