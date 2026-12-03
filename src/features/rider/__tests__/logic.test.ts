import { routeHeading, routePoint } from '@/components';
import { shifts, zones } from '@/services/fixtures/rider';
import { formatDayLabel } from '@/services';

import {
  buildShiftWeek,
  cashOutFee,
  earningsBreakdown,
  etaMinutes,
  formatSlot,
  groupByDay,
  hottestZone,
  isPickupPinValid,
  nextTurn,
  shiftHours,
  summarizeDocuments,
  zoneDistanceKm,
} from '../logic';

describe('navigation helpers', () => {
  test('etaMinutes scales with distance at city speed', () => {
    expect(etaMinutes(0)).toBe(0);
    expect(etaMinutes(10.5)).toBeCloseTo(30, 5);
  });

  test('nextTurn picks the upcoming maneuver and its distance', () => {
    const early = nextTurn('toDrop', 0, 10);
    expect(early.step.instruction).toMatch(/Lafayette/);
    expect(early.km).toBeCloseTo(0.78, 2);
    expect(nextTurn('toDrop', 0.6, 10).step.instruction).toMatch(/Bowery/);
  });

  test('nextTurn ends on the arrival step', () => {
    const end = nextTurn('toPickup', 0.99, 1.1);
    expect(end.step.instruction).toBe('Arrive at pickup');
    expect(end.km).toBeLessThan(0.02);
  });
});

describe('route geometry', () => {
  test('routePoint clamps to the route ends', () => {
    expect(routePoint(-1)).toEqual({ x: 120, y: 540 });
    expect(routePoint(2)).toEqual({ x: 320, y: 90 });
  });

  test('heading turns smoothly: no jump above 15 degrees per 1% of the route', () => {
    let previous = routeHeading(0);
    for (let i = 1; i <= 100; i++) {
      const next = routeHeading(i / 100);
      const delta = Math.abs(((next - previous + 540) % 360) - 180);
      expect(delta).toBeLessThan(15);
      previous = next;
    }
  });

  test('heading flips by half a turn when the leg runs in reverse', () => {
    const forward = routeHeading(0.3);
    const reverse = routeHeading(0.3, true);
    expect((((reverse - forward) % 360) + 360) % 360).toBeCloseTo(180, 5);
  });
});

describe('payout and earnings', () => {
  const instant = { feeRate: 0.015, feeMin: 0.5 };

  test('instant cash out charges a percentage with a minimum', () => {
    expect(cashOutFee(412.3, instant)).toBe(6.18);
    expect(cashOutFee(10, instant)).toBe(0.5);
  });

  test('bank transfers are free', () => {
    expect(cashOutFee(412.3, { feeRate: 0, feeMin: 0 })).toBe(0);
  });

  test('earningsBreakdown splits fares from tips and incentives', () => {
    const b = earningsBreakdown({ total: { amount: 100 }, trips: 8, tips: { amount: 20 }, incentives: { amount: 10 }, series: [{ label: 'Mon', value: 40 }, { label: 'Tue', value: 60 }] });
    expect(b.fares).toBe(70);
    expect(b.perTrip).toBe(12.5);
    expect(b.best.label).toBe('Tue');
  });

  test('earningsBreakdown copes with an empty period', () => {
    expect(earningsBreakdown({ total: { amount: 0 }, trips: 0, tips: { amount: 0 }, incentives: { amount: 0 }, series: [] }).perTrip).toBe(0);
  });
});

describe('pickup and documents', () => {
  test('only the demo PIN is accepted', () => {
    expect(isPickupPinValid('4821')).toBe(true);
    expect(isPickupPinValid('1234')).toBe(false);
    expect(isPickupPinValid('')).toBe(false);
  });

  test('summarizeDocuments counts each state', () => {
    const base = { id: '', kind: 'national_id', title: '', description: '' } as const;
    const s = summarizeDocuments([
      { ...base, status: 'approved' },
      { ...base, status: 'in_review' },
      { ...base, status: 'rejected' },
      { ...base, status: 'missing' },
      { ...base, status: 'uploading' },
    ]);
    expect(s).toEqual({ total: 5, approved: 1, inReview: 1, uploading: 1, actionNeeded: 2 });
  });
});

describe('shifts', () => {
  test('buildShiftWeek lays out seven consecutive days starting yesterday', () => {
    const week = buildShiftWeek(shifts);
    expect(week).toHaveLength(7);
    expect(week[1].isToday).toBe(true);
    expect(week[1].shifts.map((s) => s.id)).toEqual(['sh_1', 'sh_2']);
    expect(week[0].weekday).toBe('Tue');
  });

  test('formatSlot and shiftHours read the 24h range', () => {
    expect(formatSlot({ start: '12:00', end: '16:00' })).toBe('12 PM – 4 PM');
    expect(formatSlot({ start: '09:30', end: '13:00' })).toBe('9:30 AM – 1 PM');
    expect(shiftHours({ start: '19:00', end: '23:00' })).toBe(4);
  });
});

describe('history and zones', () => {
  test('groupByDay keeps order and splits on the calendar day', () => {
    const groups = groupByDay([{ at: '2026-12-02T15:00:00.000Z' }, { at: '2026-12-02T14:00:00.000Z' }, { at: '2026-12-01T15:00:00.000Z' }]);
    expect(groups.map((g) => g.items.length)).toEqual([2, 1]);
  });

  test('dayHeading names today and yesterday', () => {
    expect(formatDayLabel('2026-12-02T10:00:00-05:00')).toBe('Today');
    expect(formatDayLabel('2026-12-01T10:00:00-05:00')).toBe('Yesterday');
    expect(formatDayLabel('2026-11-28T10:00:00-05:00')).toMatch(/Sat/);
  });

  test('hottestZone prefers the highest multiplier and zoneDistanceKm is positive', () => {
    expect(hottestZone(zones).name).toBe('SoHo');
    expect(zoneDistanceKm(zones[0])).toBeGreaterThan(0);
  });
});
