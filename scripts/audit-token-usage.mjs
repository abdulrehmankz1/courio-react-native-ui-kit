// Lists raw `colors.primary` used as a fill or selection colour (the "two oranges" check). Usage: node scripts/audit-token-usage.mjs [--json] [--strict]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['src/features', 'src/components'];
const args = process.argv.slice(2);
const RAW = /colors\.primary(?![A-Za-z])/;
const FILL = /(backgroundColor|bg|fill|colors)\s*[:=]\s*[^,;}]*colors\.primary(?![A-Za-z])|interpolateColor\([^)]*colors\.primary(?![A-Za-z])[^)]*\)/;
const LABEL = /onPrimary|<Text\b|<IconLabel\b|<Icon\b|label=|color="onPrimary"|tint=/;
const CONTEXT = 6;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : walk(full);
    return /\.tsx?$/.test(e.name) ? [full] : [];
  });
}

export function scan(source) {
  const lines = source.split(/\r?\n/);
  const hits = [];
  lines.forEach((line, i) => {
    if (!RAW.test(line) || !FILL.test(line) || /audit-tokens-ignore/.test(lines[i - 1] ?? '')) return;
    const near = lines.slice(i, i + CONTEXT + 1).join('\n');
    hits.push({ line: i + 1, kind: /borderColor/.test(line) && !/backgroundColor/.test(line) ? 'border' : 'fill', withLabel: LABEL.test(near), code: line.trim().slice(0, 140) });
  });
  return hits;
}

const report = DIRS.flatMap((d) => walk(path.join(ROOT, d))).flatMap((file) =>
  scan(fs.readFileSync(file, 'utf8')).map((h) => ({ file: path.relative(ROOT, file).replaceAll('\\', '/'), ...h })),
);

if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
else {
  const labelled = report.filter((r) => r.withLabel);
  console.log(`Raw colors.primary as a fill/selection colour: ${report.length} (${labelled.length} with text or an icon on/near it: use primaryFill + onPrimary; borders and indicators: primaryStrong)`);
  for (const r of report) console.log(`${(r.withLabel ? 'LABEL ' : '') + r.kind}`.padEnd(13) + `${r.file}:${r.line}  ${r.code}`);
  console.log('Decorative fills with nothing on top (illustration, map route, accent dot) may stay; mark them with an `audit-tokens-ignore` comment.');
}
if (args.includes('--strict') && report.length) process.exit(1);
