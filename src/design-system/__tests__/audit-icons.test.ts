const { spawnSync } = require('node:child_process');
const { mkdtempSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

const script = path.resolve(process.cwd(), 'scripts/audit-icon-alignment.mjs');
const header = "import { View } from 'react-native';\nimport { Icon, Text } from '@/design-system';\n";

function audit(body: string): number {
  const file = path.join(mkdtempSync(path.join(tmpdir(), 'audit-')), 'Sample.tsx');
  writeFileSync(file, `${header}export const A = () => (${body});\n`);
  return JSON.parse(spawnSync('node', [script, file, '--json'], { encoding: 'utf8' }).stdout).total;
}

describe('audit-icon-alignment', () => {
  it('flags a hand-rolled icon + single text row', () => {
    expect(audit("<View style={{ flexDirection: 'row', alignItems: 'center' }}><Icon icon={X} /><Text>Hi</Text></View>")).toBe(1);
  });

  it('does not flag a centred icon beside a multi-line text block', () => {
    expect(audit("<View style={{ flexDirection: 'row', alignItems: 'center' }}><Icon icon={X} /><View><Text>A</Text><Text>B</Text></View></View>")).toBe(0);
  });

  it('flags a top-aligned icon beside a text block', () => {
    expect(audit("<View style={{ flexDirection: 'row' }}><Icon icon={X} /><View><Text>A</Text><Text>B</Text></View></View>")).toBe(1);
  });
});
