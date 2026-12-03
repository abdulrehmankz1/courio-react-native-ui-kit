import { getFaqs, getPlans, getPromos, getRewards, localizeCopy, moneyCopy } from '@/services';

const strings = (value: unknown): string[] => (typeof value === 'string' ? [value] : Array.isArray(value) ? value.flatMap(strings) : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : []);

describe('moneyCopy', () => {
  it('renders {usd:x} tokens in the chosen currency with the money formatter', () => {
    expect(moneyCopy('{usd:12} off', 'USD')).toBe('$12 off');
    expect(moneyCopy('From {usd:18.40}', 'USD')).toBe('From $18.40');
    expect(moneyCopy('{usd:12} off', 'EUR')).toBe('€11.04 off');
    expect(moneyCopy('Above {usd:3000}', 'JPY')).toBe('Above ¥453,000');
  });

  it('leaves copy without tokens unchanged', () => {
    expect(moneyCopy('Free bike delivery', 'GBP')).toBe('Free bike delivery');
  });

  it('localizes nested fixture data and keeps numbers', () => {
    expect(localizeCopy({ title: '{usd:5} off', cost: 600, perks: ['Up to {usd:300}'] }, 'GBP')).toEqual({ title: '£3.95 off', cost: 600, perks: ['Up to £237'] });
  });
});

describe('copy-bearing API calls', () => {
  it.each(['USD', 'EUR', 'JPY'] as const)('promos, plans, rewards and FAQs carry no raw tokens in %s', async (currency) => {
    const all = strings([await getPromos(currency), await getPlans(currency), await getRewards(currency), await getFaqs(currency)]);
    expect(all.filter((s) => s.includes('{usd:'))).toEqual([]);
    if (currency !== 'USD') expect(all.filter((s) => /\$\d/.test(s))).toEqual([]);
  });
});

describe('fixture and screen copy', () => {
  const fs = jest.requireActual<typeof import('node:fs')>('node:fs');
  const path = jest.requireActual<typeof import('node:path')>('node:path');
  const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() && e.name !== '__tests__' ? files(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [path.join(dir, e.name)] : []));
  const src = path.resolve(__dirname, '../..');

  it('has no literal $<amount> in fixtures or user-facing strings outside {usd:} tokens', () => {
    const hits = files(src).flatMap((f) => fs.readFileSync(f, 'utf8').split(/\r?\n/).map((line, i) => ({ f, i, line })).filter(({ line }) => /(^|[^{$\w])\$\d/.test(line) && !/^\s*\/\//.test(line)).map(({ f, i }) => `${path.relative(src, f)}:${i + 1}`));
    expect(hits).toEqual([]);
  });
});
