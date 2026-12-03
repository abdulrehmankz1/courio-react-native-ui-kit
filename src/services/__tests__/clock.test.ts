import { clockNow, formatDayLabel, formatRelative, freezeClock, nowIso, NOW } from '@/services';
import { upcomingDays, windowStartIso } from '@/features/orders/schedule';
import { localMinutes } from '@/services/time';

const FROZEN = '2026-12-02T10:30:00-05:00';

afterEach(() => freezeClock(FROZEN));

describe('app clock', () => {
  test('tests run frozen at the fixture anchor', () => {
    expect(nowIso()).toBe(new Date(FROZEN).toISOString());
    expect(NOW).toBe(nowIso());
  });

  test('a record stamped with the app clock reads as just now and today', () => {
    const at = nowIso();
    expect(formatRelative(at)).toBe('just now');
    expect(formatDayLabel(at)).toBe('Today');
  });

  test('unfreezing follows the real clock', () => {
    freezeClock(null);
    expect(Math.abs(clockNow() - Date.now())).toBeLessThan(50);
  });

  test('the first schedule day is today on the live clock', () => {
    freezeClock('2027-01-15T09:00:00-05:00');
    expect(upcomingDays(2)[0].label).toBe('Today');
    expect(new Date(upcomingDays(1)[0].startMs).getDate()).toBe(15);
  });

  test('delivery windows keep their wall-clock start on a DST day', () => {
    freezeClock('2027-03-13T09:00:00-05:00');
    const dstDay = upcomingDays(2)[1];
    expect(localMinutes(windowStartIso(dstDay, { id: 'w08', from: 8, to: 10, label: '' }))).toBe(8 * 60);
  });
});
