import { Children, type ReactNode } from 'react';
import { View, type ViewProps, type ViewStyle } from 'react-native';

import { spacing, type SpacingToken } from '../tokens';

type FlexProps = ViewProps & {
  gap?: SpacingToken;
  align?: ViewStyle['alignItems'];
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  wrap?: boolean;
  flex?: number;
  padding?: SpacingToken;
  paddingX?: SpacingToken;
  paddingY?: SpacingToken;
};

const justifyMap = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
} as const;

function flexStyle(direction: 'row' | 'column', p: FlexProps): ViewStyle {
  return {
    flexDirection: direction,
    gap: p.gap ? spacing[p.gap] : undefined,
    alignItems: p.align ?? (direction === 'row' ? 'center' : undefined),
    justifyContent: p.justify ? justifyMap[p.justify] : undefined,
    flexWrap: p.wrap ? 'wrap' : undefined,
    flex: p.flex,
    padding: p.padding ? spacing[p.padding] : undefined,
    paddingHorizontal: p.paddingX ? spacing[p.paddingX] : undefined,
    paddingVertical: p.paddingY ? spacing[p.paddingY] : undefined,
  };
}

export function Row({ style, gap, align, justify, wrap, flex, padding, paddingX, paddingY, ...rest }: FlexProps) {
  return <View {...rest} style={[flexStyle('row', { gap, align, justify, wrap, flex, padding, paddingX, paddingY }), style]} />;
}

export function Column({ style, gap, align, justify, wrap, flex, padding, paddingX, paddingY, ...rest }: FlexProps) {
  return <View {...rest} style={[flexStyle('column', { gap, align, justify, wrap, flex, padding, paddingX, paddingY }), style]} />;
}

export function Spacer({ size, flex }: { size?: SpacingToken; flex?: boolean }) {
  return <View style={flex ? { flex: 1 } : { width: size ? spacing[size] : 0, height: size ? spacing[size] : 0 }} />;
}

export type GridProps = { columns: number; gap?: SpacingToken; rowGap?: SpacingToken; children: ReactNode; testID?: string };

// Equal-width columns; a short last row keeps its cells the same width as the rows above.
export function Grid({ columns, gap = 'sm', rowGap, children, testID }: GridProps) {
  const cells = Children.toArray(children);
  const rows = Array.from({ length: Math.ceil(cells.length / columns) }, (_, r) => cells.slice(r * columns, r * columns + columns));
  return (
    <View testID={testID} style={{ gap: spacing[rowGap ?? gap] }}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: spacing[gap] }}>
          {row.map((cell, c) => (
            <View key={c} style={{ flex: 1 }}>
              {cell}
            </View>
          ))}
          {Array.from({ length: columns - row.length }, (_, k) => (
            <View key={`f${k}`} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </View>
  );
}
