import generated from './licenses.generated.json';
import type { LicenseEntry } from './types';

const data = generated as unknown as { bodies: Record<string, string>; spdx: Record<string, string>; packages: (Omit<LicenseEntry, 'kind'> & { kind: string })[] };

export const licenses: readonly LicenseEntry[] = data.packages.map((e) => ({ ...e, kind: e.kind === 'font' ? 'font' : 'package' }));

export const spdxUrl = (license: string) => `https://spdx.org/licenses/${encodeURIComponent(license.replace(/[()]/g, '').split(/ (?:AND|OR) /)[0])}.html`;

// Copyright lines plus the shared licence text; a package without a licence file falls back to the standard text of its SPDX id.
export function licenseTextOf(entry: LicenseEntry): { text: string; bundled: boolean } | null {
  const own = entry.bodyId ? data.bodies[entry.bodyId] : undefined;
  const body = own ?? (data.spdx[entry.license] ? data.bodies[data.spdx[entry.license]] : undefined);
  if (!body) return null;
  return { text: [entry.copyright, reflowLicenseText(body)].filter(Boolean).join('\n\n'), bundled: !!own };
}

const searchText = new WeakMap<LicenseEntry, string>();
const haystack = (e: LicenseEntry) => {
  let h = searchText.get(e);
  if (h === undefined) searchText.set(e, (h = `${e.name} ${e.license} ${e.author ?? ''}`.toLowerCase()));
  return h;
};

export function groupLicenses(entries: readonly LicenseEntry[], query: string) {
  const q = query.trim().toLowerCase();
  const groups = new Map<string, LicenseEntry[]>();
  for (const e of entries) {
    if (q && !haystack(e).includes(q)) continue;
    const g = groups.get(e.license);
    if (g) g.push(e);
    else groups.set(e.license, [e]);
  }
  return [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).map(([license, items]) => ({ license, items }));
}

// Joins hard-wrapped lines inside a paragraph; blank lines, list items and indented blocks keep their breaks.
const BLOCK_START = /^(\s{2,}|\t|[-*+•]\s|\d+[.)]\s|\(?[a-z0-9]\)\s)/i;

export function reflowLicenseText(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((para) => para.split('\n').reduce((out, line, i) => (i === 0 ? line : BLOCK_START.test(line) ? `${out}\n${line}` : `${out} ${line.trim()}`), ''))
    .join('\n\n');
}
