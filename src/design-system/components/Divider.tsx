import { View } from 'react-native';

import { useTheme } from '../theme';
import { spacing, type SpacingToken } from '../tokens';
import { Text } from './Text';

export type DividerProps = { inset?: SpacingToken | number; vertical?: boolean; label?: string; spacing?: SpacingToken };

export function Divider({ inset, vertical, label, spacing: gap }: DividerProps) {
  const { colors } = useTheme();
  const margin = gap ? spacing[gap] : 0;
  if (vertical) return <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: colors.line, marginHorizontal: margin }} />;
  const insetValue = typeof inset === 'number' ? inset : inset ? spacing[inset] : 0;
  if (label) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginVertical: margin }}>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.line }} />
        <Text variant="footnote" color="textSubtle">
          {label}
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.line }} />
      </View>
    );
  }
  return <View style={{ height: 1, backgroundColor: colors.line, marginStart: insetValue, marginVertical: margin }} />;
}
