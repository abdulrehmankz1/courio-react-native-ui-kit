import fs from 'node:fs';
import path from 'node:path';

// Ranges reserved for fiction: NANP 555-01XX, Ofcom London drama, ACMA and BNetzA blocks.
const FICTIONAL = [/^\+1\d{3}5550\d{3}$/, /^\+44207946\d{4}$/, /^\+61491570\d{3}$/, /^\+493023125\d{3}$/];

const roots = [path.join(__dirname, '..', 'fixtures'), path.join(__dirname, '..', '..', 'features', 'discovery', 'lockers-data.ts')];

const files = (p: string): string[] => (fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((f) => files(path.join(p, f))) : [p]);

describe('demo phone numbers', () => {
  const numbers = roots.flatMap(files).flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/phone: '(\+\d+)'/g)].map((m) => ({ file: path.basename(f), phone: m[1] })));

  it('finds the fixture numbers', () => expect(numbers.length).toBeGreaterThan(20));

  it.each([...new Set(numbers.map((n) => n.phone))])('%s is in a reserved fictional range', (phone) => {
    expect(FICTIONAL.some((re) => re.test(phone))).toBe(true);
  });
});
