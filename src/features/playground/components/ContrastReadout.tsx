import { CircleAlert, CircleCheck, Wand } from 'lucide-react-native';
import { View } from 'react-native';

import { IconLabel, Tag, Text, useTheme } from '@/design-system';

import { formatRatio, type ContrastRow } from '../model';

function Pair({ row }: { row: ContrastRow }) {
  const { colors, spacing, radius } = useTheme();
  const pass = row.grade !== 'Fail';
  const min = row.role === 'ui' ? '3:1' : '4.5:1';
  return (
    <View accessible accessibilityLabel={`${row.label}: ${formatRatio(row.ratio)}, ${pass ? `passes ${row.grade}` : `fails, needs ${min}`}`} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
      <View style={{ width: 40, height: 28, borderRadius: radius.sm, backgroundColor: row.bg, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 18, height: 10, borderRadius: radius.xs, backgroundColor: row.fg }} />
      </View>
      <View style={{ flex: 1, gap: spacing.xxs }}>
        <Text variant="callout">{row.label}</Text>
        <Text variant="footnote" color="textMuted" tabular ltr>
          {`${formatRatio(row.ratio)}  ·  ${row.fg} on ${row.bg}`}
        </Text>
      </View>
      <Tag label={row.grade} tone={pass ? 'success' : 'danger'} icon={pass ? CircleCheck : CircleAlert} />
    </View>
  );
}

// Contrast of the draft's key pairs with WCAG badges, and what createTheme corrected.
export function ContrastReadout({ rows, correction }: { rows: readonly ContrastRow[]; correction: string | null }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      {rows.map((row) => (
        <Pair key={row.id} row={row} />
      ))}
      {correction ? (
        <View accessibilityRole="text" style={{ padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.sunken }}>
          <IconLabel icon={Wand} iconColor="primary" variant="footnote" color="textMuted" align="start" label={`Auto-corrected. ${correction}`} />
        </View>
      ) : null}
    </View>
  );
}
