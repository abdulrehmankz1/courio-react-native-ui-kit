// Lists every navigable URL from the src/app tree with sample ids. Usage: node scripts/routes.mjs [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const APP_DIR = path.join(ROOT, 'src', 'app');

// Fixture ids that resolve in src/services/fixtures, keyed by the dynamic segment's parent folder.
export const SAMPLE_PARAMS = {
  default: { id: 'ord_48213' },
  courier: { id: 'cur_marco' },
  promos: { id: 'pr_move25' },
  transaction: { id: 'tx_01' },
  services: { type: 'courier' },
  // Per-screen order fixtures so each review shows its real state (cancellable, scheduled, delivered).
  cancel: { id: 'ord_48190' },
  reschedule: { id: 'ord_48177' },
  claim: { id: 'ord_47988' },
  return: { id: 'ord_47988' },
  report: { id: 'ord_47988' },
  proof: { id: 'ord_47988' },
  delivered: { id: 'ord_48151' },
  rate: { id: 'ord_48151' },
  tip: { id: 'ord_48151' },
};

// Extra query strings some screens read alongside their path params.
export const SAMPLE_QUERY = { '/courier/[id]': 'order=ord_48213' };

const ROUTE_FILE = /\.(tsx|ts|jsx|js)$/;
const PLATFORM_SUFFIX = /\.(ios|android|web|native)$/;

function walk(dir, rel = '') {
  return fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).flatMap((entry) => {
    const next = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) return walk(dir, next);
    return ROUTE_FILE.test(entry.name) ? [next] : [];
  });
}

function sampleFor(segments, param) {
  for (let i = segments.length - 1; i >= 0; i--) {
    const sample = SAMPLE_PARAMS[segments[i]];
    if (sample?.[param]) return sample[param];
  }
  return SAMPLE_PARAMS.default[param] ?? SAMPLE_PARAMS.default.id;
}

export function fileToRoute(file) {
  const base = file.replace(ROUTE_FILE, '').replace(PLATFORM_SUFFIX, '');
  const parts = base.split('/');
  const name = parts[parts.length - 1];
  if (name.startsWith('_') || name.startsWith('+')) return null;
  const segments = parts.filter((p) => !/^\(.+\)$/.test(p));
  if (segments[segments.length - 1] === 'index') segments.pop();
  const resolved = segments.map((segment, i) => {
    const dynamic = /^\[(\.\.\.)?(.+)\]$/.exec(segment);
    return dynamic ? sampleFor(segments.slice(0, i), dynamic[2]) : segment;
  });
  const pattern = `/${segments.join('/')}`;
  const query = SAMPLE_QUERY[pattern];
  return { file: `src/app/${file}`, pattern, url: `/${resolved.join('/')}${query ? `?${query}` : ''}` };
}

export function listRoutes(appDir = APP_DIR) {
  const seen = new Set();
  return walk(appDir)
    .map(fileToRoute)
    .filter((r) => r && !seen.has(r.url) && seen.add(r.url))
    .sort((a, b) => a.url.localeCompare(b.url));
}

// Git Bash rewrites a leading `/x` argument into `C:/Program Files/Git/x`; undo that and ensure one leading slash.
const normaliseRoute = (raw) => `/${raw.trim().replace(/^[A-Za-z]:[\/].*?[\/]Git(?=[\/])/i, '').replace(/^\/+/, '')}`;

// Resolves `--routes a,b` or `--all` into URL strings; exits when neither is given.
export function resolveRouteArgs(args) {
  const i = args.indexOf('--routes');
  if (i > -1 && args[i + 1]) return args[i + 1].split(',').map(normaliseRoute).filter(Boolean);
  if (args.includes('--all')) return listRoutes().map((r) => r.url);
  return null;
}

// Filesystem-safe name for an URL, e.g. /orders/ord_48213 -> orders__ord_48213.
export const slug = (url) => (url === '/' ? 'index' : url.split('?')[0].replace(/^\//, '').replace(/[^a-zA-Z0-9_-]+/g, '__'));

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const routes = listRoutes();
  if (process.argv.includes('--json')) console.log(JSON.stringify(routes, null, 2));
  else routes.forEach((r) => console.log(`${r.url.padEnd(36)} ${r.file}`));
  console.error(`${routes.length} routes`);
}
