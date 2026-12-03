// Translation coverage: catalogue keys per language, plus user-facing literals still outside the catalogue.
// Usage: node scripts/audit-i18n.mjs [--json] [--strict]  (--strict fails when a shipped language misses a catalogue key)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['src/features', 'src/components', 'src/app'];
const args = process.argv.slice(2);

// Props whose string literal is read or heard by the user.
const PROP = /\b(label|title|subtitle|message|placeholder|caption|helper|accessibilityLabel|accessibilityHint|confirmLabel|cancelLabel|description)=["{]`?([A-Za-z][^"`}]{1,})["`]/g;
// JSX text between tags that starts with a letter.
const JSX_TEXT = />\s*([A-Z][A-Za-z ,.'’!?-]{2,})\s*</g;
const TOAST = /toast\.(?:success|error|info|show|comingSoon)\(\s*['`]([^'`]{2,})['`]/g;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : walk(full);
    return /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [full] : [];
  });
}

export function literals(source) {
  const found = new Set();
  for (const re of [PROP, JSX_TEXT, TOAST]) for (const m of source.matchAll(re)) found.add(m[m.length - 1].trim());
  return [...found];
}

const { catalogueCoverage, en } = await import(pathToFileURL(path.join(ROOT, 'src/i18n/strings.ts')).href);
const coverage = catalogueCoverage();
const files = DIRS.flatMap((d) => walk(path.join(ROOT, d)));
const perFile = files.map((f) => ({ file: path.relative(ROOT, f).replace(/\\/g, '/'), strings: literals(fs.readFileSync(f, 'utf8')) })).filter((f) => f.strings.length);
const outside = perFile.reduce((n, f) => n + f.strings.length, 0);
const catalogue = Object.keys(en).length;

if (args.includes('--json')) {
  console.log(JSON.stringify({ catalogue, coverage, outside, files: perFile.length }, null, 2));
} else {
  console.log(`Catalogue: ${catalogue} keys (src/i18n/strings.ts)`);
  for (const c of coverage) console.log(`  ${c.language.padEnd(3)} ${String(c.translated).padStart(3)}/${c.total} (${Math.round((c.translated / c.total) * 100)}%)${c.missing.length ? `  missing: ${c.missing.join(', ')}` : ''}`);
  console.log(`Outside the catalogue: ~${outside} user-facing literals in ${perFile.length} files (shown in English in every language)`);
}

const gaps = coverage.filter((c) => c.missing.length);
if (args.includes('--strict') && gaps.length) {
  console.error(`audit-i18n: ${gaps.map((g) => g.language).join(', ')} miss catalogue keys`);
  process.exit(1);
}
