// Prints a WCAG 2.2 contrast table for every theme preset × scheme. Usage: node scripts/audit-contrast.mjs [--json] [--all] [--high-contrast]
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DS = path.join(ROOT, 'src', 'design-system');
const args = process.argv.slice(2);
const json = args.includes('--json');
const all = args.includes('--all');
const high = args.includes('--high-contrast');

const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const source = fs.readFileSync(file, 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  const mod = { exports: {} };
  cache.set(file, mod);
  const req = (id) => (id.startsWith('.') ? load(path.join(path.dirname(file), `${id}.ts`)) : createRequire(file)(id));
  new Function('require', 'module', 'exports', outputText)(req, mod, mod.exports);
  return mod.exports;
}

const { themePresets } = load(path.join(DS, 'presets.ts'));
const { withContrast } = load(path.join(DS, 'create-theme.ts'));
const { contrastRatio, composite } = load(path.join(DS, 'color.ts'));

// High contrast mode: text and labels 7:1 (AAA), borders and controls 4.5:1, dividers 3:1.
const TEXT = high ? 7 : 4.5;
const UI = high ? 4.5 : 3;
const surfaces = ['canvas', 'surface', 'elevated', 'sunken'];

function pairs(c) {
  const list = [];
  const add = (fg, bg, min, role) => list.push({ fg, bg, min, role });
  for (const bg of surfaces) {
    for (const fg of ['text', 'textMuted', 'textSubtle', 'primaryText', 'successText', 'warningText', 'dangerText', 'infoText']) add(fg, bg, TEXT, 'text');
    for (const fg of ['primaryStrong', 'control']) add(fg, bg, UI, 'ui');
    if (high) {
      add('lineStrong', bg, UI, 'ui');
      add('line', bg, 3, 'ui');
    }
  }
  add('primaryText', 'primarySoft', TEXT, 'text');
  add('primaryText', 'peach', TEXT, 'text');
  for (const tone of ['success', 'warning', 'danger', 'info']) add(`${tone}Text`, `${tone}Soft`, TEXT, 'text');
  add('onPrimary', 'primaryFill', TEXT, 'label');
  add('onPrimary', 'primaryFillPressed', TEXT, 'label');
  c.gradientPrimary.forEach((_, i) => add('onPrimary', `gradientPrimary[${i}]`, TEXT, 'label'));
  for (const tone of ['Success', 'Warning', 'Danger', 'Info']) add(`on${tone}`, `${tone.toLowerCase()}Fill`, TEXT, 'label');
  add('inversePrimary', 'text', TEXT, 'text');
  add('primary', 'surface', 0, 'brand');
  add('onPrimary', 'primary', 0, 'brand');
  return list;
}

function resolve(c, key, bgHint) {
  const m = key.match(/^(\w+)\[(\d+)\]$/);
  const value = m ? c[m[1]][Number(m[2])] : c[key];
  return value.length > 7 ? composite(value, c[bgHint ?? 'surface']) : value;
}

const rows = [];
for (const base of Object.values(themePresets)) {
  const preset = high ? withContrast(base, 'high') : base;
  for (const scheme of ['light', 'dark']) {
    const c = preset[scheme];
    for (const p of pairs(c)) {
      const fg = resolve(c, p.fg);
      const bg = resolve(c, p.bg);
      const ratio = contrastRatio(fg, bg);
      rows.push({ preset: preset.name, scheme, pair: `${p.fg} / ${p.bg}`, fg, bg, ratio: Number(ratio.toFixed(2)), min: p.min, role: p.role, pass: ratio >= p.min });
    }
  }
}

const failures = rows.filter((r) => !r.pass);
if (json) {
  console.log(JSON.stringify(rows, null, 2));
} else {
  const shown = all ? rows : rows.filter((r) => r.role !== 'text' || !surfaces.includes(r.pair.split(' / ')[1]) || r.pair.startsWith('primary') || r.pair.startsWith('textSubtle'));
  const pad = (s, n) => String(s).padEnd(n);
  console.log(`${pad('preset', 8)}${pad('scheme', 7)}${pad('pair', 36)}${pad('fg', 9)}${pad('bg', 9)}${pad('ratio', 8)}${pad('min', 5)}result`);
  for (const r of shown) {
    const result = r.role === 'brand' ? 'info (decorative)' : r.pass ? 'pass' : 'FAIL';
    console.log(`${pad(r.preset, 8)}${pad(r.scheme, 7)}${pad(r.pair, 36)}${pad(r.fg, 9)}${pad(r.bg, 9)}${pad(r.ratio.toFixed(2), 8)}${pad(r.min || '-', 5)}${result}`);
  }
  console.log(`\n${high ? 'High contrast (text 7:1, borders 4.5:1): ' : ''}${rows.length - failures.length}/${rows.length} pairs pass${all ? '' : ' (pass --all for every pair)'}.`);
}
if (failures.length) process.exitCode = 1;
