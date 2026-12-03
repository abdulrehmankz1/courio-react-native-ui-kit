import { SAMPLE_FILES, advanceFile, summarizeFiles, type BulkFile } from '../bulk-upload';
import { countByRole, isEmail, memberFromEmail } from '../team';

const fresh = (i = 0): BulkFile => ({ ...SAMPLE_FILES[i], id: `f${i}`, progress: 0, status: 'uploading' });

describe('bulk upload', () => {
  test('progresses through uploading, validating, done', () => {
    let f = fresh();
    const seen = new Set<string>();
    for (let i = 0; i < 20; i++) {
      f = advanceFile(f);
      seen.add(f.status);
    }
    expect([...seen]).toEqual(['uploading', 'validating', 'done']);
    expect(advanceFile(f)).toBe(f);
  });

  test('summary is ready only when all files are done', () => {
    const done = (i: number): BulkFile => ({ ...fresh(i), status: 'done', progress: 1 });
    expect(summarizeFiles([fresh()]).ready).toBe(false);
    const s = summarizeFiles([done(0), done(2)]);
    expect(s).toMatchObject({ rows: 210, errors: 2, warnings: 2, valid: 208, ready: true });
    expect(summarizeFiles([done(0), fresh(1)]).ready).toBe(false);
  });
});

describe('team', () => {
  test('validates email', () => {
    expect(isEmail('ana@studio.example')).toBe(true);
    expect(isEmail('ana@studio')).toBe(false);
  });

  test('builds an invited member from an email', () => {
    const m = memberFromEmail('Yuki.Tanaka@Studio.example', 'viewer');
    expect(m).toMatchObject({ name: 'Yuki Tanaka', initials: 'YT', status: 'invited', role: 'viewer', email: 'yuki.tanaka@studio.example' });
  });

  test('counts by role', () => {
    const list = [memberFromEmail('a@b.co', 'admin'), memberFromEmail('c@d.co', 'viewer')];
    expect(countByRole(list, 'all')).toBe(2);
    expect(countByRole(list, 'admin')).toBe(1);
  });
});
