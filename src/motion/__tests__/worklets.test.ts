import { execFileSync } from 'node:child_process';
import path from 'node:path';

import { dockOffset } from '@/components';

import { timing } from '../tokens';

describe('worklet safety', () => {
  it('no worklet calls a non-worklet project function or reads an uncaptured default param', () => {
    const root = path.resolve(__dirname, '../../..');
    expect(() => execFileSync(process.execPath, [path.join(root, 'scripts', 'audit-worklets.mjs')], { cwd: root, stdio: 'pipe' })).not.toThrow();
  }, 120000);

  it('helpers used on the UI runtime keep their JS behaviour', () => {
    expect(timing('fast')).toMatchObject({ duration: 160 });
    expect(dockOffset(0, 0, 0)).toBe(12);
    expect(dockOffset(300, 20, 0, 8)).toBe(328);
  });
});
