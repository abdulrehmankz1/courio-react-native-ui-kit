import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

import * as fx from '../fixtures';

const strings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
};
const all = strings(Object.values(fx));

describe('fixture consistency', () => {
  it('prices yearly plans as exactly twelve displayed monthly payments', () => {
    for (const plan of fx.plans) {
      const perMonth = Math.round((plan.yearly.amount / 12) * 100) / 100;
      expect(Math.round(perMonth * 12 * 100) / 100).toBe(plan.yearly.amount);
    }
  });

  it('keeps the business week inside the month', () => {
    const week = fx.businessOverview.weekly.reduce((t, d) => t + d.value, 0);
    expect(week).toBeLessThan(fx.businessOverview.shipmentsThisMonth / 3);
    expect(fx.businessOverview.topDestinations.reduce((t, d) => t + d.count, 0)).toBeLessThanOrEqual(fx.businessOverview.shipmentsThisMonth);
  });

  it('uses only valid phone numbers', () => {
    const phones = all.filter((s) => /^\+\d{8,15}$/.test(s));
    expect(phones.length).toBeGreaterThan(10);
    for (const p of phones) expect([p, parsePhoneNumberFromString(p)?.isValid()]).toEqual([p, true]);
  });

  it('uses reserved example domains for every email', () => {
    const emails = all.flatMap((s) => s.match(/[\w.+-]+@[\w.-]+/g) ?? []);
    expect(emails.length).toBeGreaterThan(0);
    for (const e of emails) expect(e).toMatch(/@([\w-]+\.)*example(\.(com|org|net))?$/);
  });

  it('samples rating and tipping on an unrated delivered order, and proof on a rated one', () => {
    const byId = (id: string) => fx.orders.find((o) => o.id === id);
    const sample = (segment: string) => COURIO_ROUTES.find((u) => u.startsWith(`/${segment}/`))?.split('/')[2] ?? '';
    for (const segment of ['rate', 'tip', 'delivered']) expect([byId(sample(segment))?.status, byId(sample(segment))?.rating]).toEqual(['delivered', undefined]);
    expect(byId(sample('proof'))?.rating).toBeGreaterThan(0);
  });

  it('dates nothing in the past as upcoming, or in the future as done', () => {
    const now = Date.parse(fx.NOW);
    for (const o of fx.orders) {
      if (o.status === 'delivered') expect(Date.parse(o.eta)).toBeLessThanOrEqual(now);
      expect(Date.parse(o.createdAt)).toBeLessThanOrEqual(now);
    }
    for (const n of fx.notifications) expect(Date.parse(n.at)).toBeLessThanOrEqual(now);
    for (const t of fx.transactions) expect(Date.parse(t.at)).toBeLessThanOrEqual(now);
  });
});
