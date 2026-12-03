import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Text, useTheme } from '@/design-system';

export type DemoCardProps = { title: string; note?: string; children: ReactNode };

export function DemoCard({ title, note, children }: DemoCardProps) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
      <View style={{ gap: 2 }}>
        <Text variant="overline" color="textSubtle" uppercase>
          {title}
        </Text>
        {note ? (
          <Text variant="footnote" color="textMuted">
            {note}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function DemoRow({ children, gap = 'sm' }: { children: ReactNode; gap?: 'sm' | 'md' }) {
  const { spacing } = useTheme();
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing[gap] }}>{children}</View>;
}

export function CodeBlock({ children }: { children: string }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.sunken }}>
      <Text variant="footnote" color="textMuted">
        {children}
      </Text>
    </View>
  );
}
