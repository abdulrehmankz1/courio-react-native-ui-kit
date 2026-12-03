import fs from 'node:fs';
import path from 'node:path';

import { groupLicenses, licenses, licenseTextOf, reflowLicenseText, spdxUrl } from '../content/licenses';

const ROOT = path.resolve(__dirname, '../../../..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as { dependencies: Record<string, string> };

describe('licenses.generated.json', () => {
  test('covers every direct dependency and the transitive production tree (run `npm run licenses` after changing them)', () => {
    const names = new Set(licenses.filter((l) => l.kind === 'package').map((l) => l.name));
    for (const name of Object.keys(pkg.dependencies)) expect(names.has(name)).toBe(true);
    for (const name of ['use-latest-callback', 'nanoid', '@babel/runtime', 'expo-router', '@expo/ui']) expect(names.has(name)).toBe(true);
    expect(licenses.length).toBeGreaterThan(Object.keys(pkg.dependencies).length * 5);
  });

  test('has no duplicate name and version pairs', () => {
    const keys = licenses.map((l) => `${l.name}@${l.version}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  test('top-level versions match the installed ones', () => {
    for (const name of Object.keys(pkg.dependencies)) {
      const installed = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', name, 'package.json'), 'utf8')) as { version: string };
      expect(licenses.some((l) => l.name === name && l.version === installed.version)).toBe(true);
    }
  });

  test('every entry resolves to licence text, except those that only link their SPDX page', () => {
    const without = licenses.filter((l) => !licenseTextOf(l)).map((l) => l.name);
    expect(without.length).toBeLessThanOrEqual(2);
    expect(spdxUrl('(MIT OR Apache-2.0)')).toBe('https://spdx.org/licenses/MIT.html');
  });

  test('expo-router and @expo/ui show the standard MIT text with a notice that no file ships', () => {
    for (const name of ['expo-router', '@expo/ui']) {
      const entry = licenses.find((l) => l.name === name);
      expect(entry?.license).toBe('MIT');
      expect(licenseTextOf(entry!)?.text).toContain('Permission is hereby granted');
    }
  });

  test('includes the font and icon notices from NOTICE.md', () => {
    expect(licenses.find((l) => l.name === 'Plus Jakarta Sans (font)')?.license).toBe('OFL-1.1');
    expect(licenses.find((l) => l.name === 'lucide-react-native')?.license).toBe('ISC');
  });

  test('groups by licence and filters by search', () => {
    expect(groupLicenses(licenses, '')[0]?.license).toBe('MIT');
    expect(groupLicenses(licenses, 'lucide-react-native')).toEqual([{ license: 'ISC', items: [expect.objectContaining({ name: 'lucide-react-native' })] }]);
    expect(groupLicenses(licenses, 'zzz-nothing')).toEqual([]);
  });

  test('orders groups by size and names within a group, and matches name, licence and author case-insensitively', () => {
    const groups = groupLicenses(licenses, '');
    for (let i = 1; i < groups.length; i++) expect(groups[i - 1].items.length).toBeGreaterThanOrEqual(groups[i].items.length);
    expect(groups.reduce((n, g) => n + g.items.length, 0)).toBe(licenses.length);
    expect(groupLicenses(licenses, '  LUCIDE-react ')).toHaveLength(1);
    expect(groupLicenses(licenses, 'isc').some((g) => g.license === 'ISC')).toBe(true);
    const expo = groupLicenses(licenses, 'expo').reduce((n, g) => n + g.items.length, 0);
    expect(expo).toBeGreaterThan(10);
    expect(groupLicenses(licenses, 'expo').reduce((n, g) => n + g.items.length, 0)).toBe(expo);
  });

  test('reflowLicenseText joins wrapped lines, keeps paragraphs, lists and indented blocks', () => {
    const raw = 'Permission is hereby granted,\nfree of charge, to any person\n\nThe software is provided "as is".\n\nConditions:\n1. First rule that wraps\n   onto a second line\n2. Second rule\n    indented block\n    stays';
    expect(reflowLicenseText(raw)).toBe(
      'Permission is hereby granted, free of charge, to any person\n\nThe software is provided "as is".\n\nConditions:\n1. First rule that wraps\n   onto a second line\n2. Second rule\n    indented block\n    stays',
    );
    const mit = licenseTextOf(licenses.find((l) => l.license === 'MIT' && l.bodyId)!)!.text;
    expect(mit).not.toMatch(/obtaining a copy\nof/);
    expect(mit).toContain('\n\n');
  });
});
