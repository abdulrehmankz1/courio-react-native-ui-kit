import { formatTimer } from '@/services';
import { MAX_TRIPS, resetTrips, seedTrip, snapshotAt, tripCount } from '../hooks/use-live-progress';
import { maxTip, parseTip, tipPresets } from '../tips';

describe('snapshotAt', () => {
  test('starts at the fixture progress and ETA', () => {
    expect(snapshotAt(0, 0.62, 14, 90_000)).toEqual({ progress: 0.62, etaMinutes: 14, arrived: false });
  });

  test('moves linearly and counts the ETA down', () => {
    const half = snapshotAt(45_000, 0.6, 10, 90_000);
    expect(half.progress).toBeCloseTo(0.8);
    expect(half.etaMinutes).toBe(5);
    expect(half.arrived).toBe(false);
  });

  test('arrives at the end and never overshoots', () => {
    expect(snapshotAt(120_000, 0.6, 10, 90_000)).toEqual({ progress: 1, etaMinutes: 0, arrived: true });
    expect(snapshotAt(-5, 0.6, 10, 90_000).progress).toBe(0.6);
  });
});

describe('formatTimer', () => {
  test.each([
    [0, '00:00'],
    [9.7, '00:09'],
    [75, '01:15'],
    [3725, '1:02:05'],
    [-4, '00:00'],
  ])('%d s -> %s', (s, out) => expect(formatTimer(s)).toBe(out));
});

describe('tips', () => {
  test('presets adapt to the currency', () => {
    expect(tipPresets('USD')).toEqual([2, 3, 5]);
    expect(tipPresets('AED')).toEqual([5, 10, 20]);
    expect(maxTip('JPY')).toBe(15000);
  });

  test('parses custom amounts and reports errors', () => {
    expect(parseTip('4,50', 'EUR')).toEqual({ amount: 4.5 });
    expect(parseTip('', 'USD').error).toBe('Enter an amount');
    expect(parseTip('abc', 'USD').error).toBe('Enter an amount above zero');
    expect(parseTip('0', 'USD').error).toBe('Enter an amount above zero');
    expect(parseTip('250', 'USD').error).toContain('capped');
    expect(parseTip('599999', 'USD').amount).toBe(0);
  });
});

describe('trip registry', () => {
  afterEach(resetTrips);

  test('forgets the oldest trips past the cap and clears on reset', () => {
    for (let i = 0; i < MAX_TRIPS + 8; i++) seedTrip(`ord_${i}`, 60_000);
    expect(tripCount()).toBe(MAX_TRIPS);
    resetTrips();
    expect(tripCount()).toBe(0);
  });
});
