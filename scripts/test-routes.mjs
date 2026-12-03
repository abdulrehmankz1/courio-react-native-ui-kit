// Runs the route smoke test over every route or a given list. Usage: node scripts/test-routes.mjs [/home,/wallet] [-- jest args]
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const split = argv.indexOf('--');
const own = split > -1 ? argv.slice(0, split) : argv;
const jestArgs = split > -1 ? argv.slice(split + 1) : [];
// Git Bash rewrites `/home` into `C:/Program Files/Git/home`; strip that back off.
const routes = own[0] ? own[0].split(',').map((r) => r.trim().replace(/^[A-Za-z]:\/.*?\/Git(?=\/)/i, '')).join(',') : 'all';

const jestBin = path.join(ROOT, 'node_modules', 'jest', 'bin', 'jest.js');
const result = spawnSync(process.execPath, [jestBin, 'src/test-utils/__tests__/routes.smoke.test.tsx', ...jestArgs], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, ROUTES: routes },
});
process.exit(result.status ?? 1);
