// Writes src/features/legal/content/licenses.generated.json for the production dependency tree (npm ls --omit=dev --all). Usage: node scripts/generate-licenses.mjs
import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src', 'features', 'legal', 'content', 'licenses.generated.json');
const LICENSE_FILE = /^(licen[cs]e|copying)([-._].*)?$/i;
const COPYRIGHT_LINE = /^\s*(copyright\b|\(c\)|©)/i;

// Material that ships with the app but is not an npm package name of its own (see NOTICE.md).
const EXTRAS = [
  {
    name: 'Plus Jakarta Sans (font)',
    version: '2.7',
    license: 'OFL-1.1',
    repository: 'https://github.com/tokotype/PlusJakartaSans',
    author: 'Tokotype',
    copyright: 'Copyright 2020 The Plus Jakarta Sans Project Authors (https://github.com/tokotype/PlusJakartaSans).',
    body: 'This Font Software is licensed under the SIL Open Font License, Version 1.1. The full licence is available at https://openfontlicense.org.',
    kind: 'font',
  },
];

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

const licenseOf = (pkg) => {
  if (typeof pkg.license === 'string') return pkg.license;
  if (pkg.license?.type) return pkg.license.type;
  if (Array.isArray(pkg.licenses)) return pkg.licenses.map((l) => l.type ?? l).join(' OR ');
  return 'UNKNOWN';
};

const repoOf = (pkg) => {
  const raw = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url;
  if (!raw) return pkg.homepage ?? null;
  const url = raw.replace(/^git\+/, '').replace(/\.git$/, '').replace(/^git:\/\//, 'https://').replace(/^ssh:\/\/git@/, 'https://');
  if (/^github:/.test(url)) return `https://github.com/${url.slice(7)}`;
  if (/^[\w.-]+\/[\w.-]+$/.test(url)) return `https://github.com/${url}`;
  return url;
};

const authorOf = (pkg) => {
  const a = pkg.author;
  if (!a) return null;
  return typeof a === 'string' ? a.replace(/\s*<[^>]*>/, '').replace(/\s*\([^)]*\)/, '').trim() : (a.name ?? null);
};

// Splits a licence file into its copyright lines and the shared licence body, so one MIT text serves every MIT package.
export function splitLicenseText(raw) {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const copyright = lines.filter((l) => COPYRIGHT_LINE.test(l)).map((l) => l.trim());
  const body = lines.filter((l) => !COPYRIGHT_LINE.test(l)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return { copyright: copyright.length ? copyright.join('\n') : null, body };
}

const bodyKey = (body) => crypto.createHash('sha1').update(body.toLowerCase().replace(/\s+/g, ' ')).digest('hex').slice(0, 10);

const licenseFileOf = (dir) => {
  const file = fs.readdirSync(dir, { withFileTypes: true }).find((f) => f.isFile() && LICENSE_FILE.test(f.name));
  return file ? fs.readFileSync(path.join(dir, file.name), 'utf8') : null;
};

const productionDirs = (root) =>
  execSync('npm ls --omit=dev --all --parseable', { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && path.resolve(l) !== path.resolve(root));

export function collectLicenses(root = ROOT) {
  const bodies = {};
  const seen = new Map();
  for (const dir of productionDirs(root)) {
    if (!fs.existsSync(path.join(dir, 'package.json'))) continue;
    const pkg = readJson(path.join(dir, 'package.json'));
    if (!pkg.name || !pkg.version || seen.has(`${pkg.name}@${pkg.version}`)) continue;
    // Platform-specific binaries (os/cpu) differ per host; skipping them keeps the output identical on every OS.
    if (pkg.os || pkg.cpu) continue;
    const raw = licenseFileOf(dir);
    const split = raw ? splitLicenseText(raw) : { copyright: null, body: '' };
    const bodyId = split.body ? bodyKey(split.body) : null;
    if (bodyId && !bodies[bodyId]) bodies[bodyId] = split.body;
    seen.set(`${pkg.name}@${pkg.version}`, { name: pkg.name, version: pkg.version, license: licenseOf(pkg), repository: repoOf(pkg), author: authorOf(pkg), copyright: split.copyright, bodyId, kind: 'package' });
  }
  for (const { body, ...extra } of EXTRAS) {
    const bodyId = bodyKey(body);
    bodies[bodyId] = body;
    seen.set(extra.name, { ...extra, bodyId });
  }
  const packages = [...seen.values()].sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version, undefined, { numeric: true }));
  // For packages that ship no licence file: the most common body published under the same SPDX id.
  const tally = {};
  for (const p of packages) if (p.bodyId) tally[p.license] = { ...tally[p.license], [p.bodyId]: (tally[p.license]?.[p.bodyId] ?? 0) + 1 };
  const spdx = Object.fromEntries(Object.entries(tally).map(([id, t]) => [id, Object.entries(t).sort((a, b) => b[1] - a[1])[0][0]]));
  return { bodies: Object.fromEntries(Object.entries(bodies).sort(([a], [b]) => a.localeCompare(b))), spdx, packages };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const data = collectLicenses();
  fs.writeFileSync(OUT, `${JSON.stringify(data)}\n`);
  console.log(`Wrote ${data.packages.length} packages and ${Object.keys(data.bodies).length} licence texts to ${path.relative(ROOT, OUT)}`);
}
