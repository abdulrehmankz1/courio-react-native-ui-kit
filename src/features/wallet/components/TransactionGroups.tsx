import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Divider, SectionLabel, SkeletonLine, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { TransactionRow, TransactionRowSkeleton } from '@/components';
import type { Transaction } from '@/services';

import { groupByDay } from '../transactions';

// The day card that holds rows; shared so the skeleton has the same surface, padding and border.
function DayCard({ children }: { children: ReactNode }) {
  const { colors, spacing, radius, isDark, shadow } = useTheme();
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: spacing.lg, borderWidth: isDark ? 1 : 0, borderColor: colors.line, ...(isDark ? {} : shadow('sm')) }}>
      {children}
    </View>
  );
}

export function TransactionGroups({ transactions }: { transactions: readonly Transaction[] }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }}>
      {groupByDay(transactions).map((group, g) => (
        <StaggerItem key={group.key} index={g} style={{ gap: spacing.sm }}>
          <SectionLabel>{group.label}</SectionLabel>
          <DayCard>
            {group.items.map((tx, i) => (
              <View key={tx.id}>
                {i > 0 ? <Divider /> : null}
                <TransactionRow tx={tx} onPress={() => router.push({ pathname: '/wallet/transaction/[id]', params: { id: tx.id } })} />
              </View>
            ))}
          </DayCard>
        </StaggerItem>
      ))}
    </View>
  );
}

export function TransactionSkeleton({ groups = [3, 2] }: { groups?: readonly number[] }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }} accessibilityLabel="Loading activity" accessibilityRole="progressbar">
      {groups.map((rows, g) => (
        <View key={g} style={{ gap: spacing.sm }}>
          <SkeletonLine variant="overline" width={72} />
          <DayCard>
            {Array.from({ length: rows }, (_, i) => (
              <View key={i}>
                {i > 0 ? <Divider /> : null}
                <TransactionRowSkeleton />
              </View>
            ))}
          </DayCard>
        </View>
      ))}
    </View>
  );
}
