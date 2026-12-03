import type { LucideIcon } from 'lucide-react-native';
import { ArrowDownLeft, ArrowUpRight, Gift, HandCoins, Package, RotateCcw, Send } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon, PressableScale, Skeleton, SkeletonLine, spacing, Text, useTheme } from '@/design-system';
import { formatMoney, formatRelative, type Transaction, type TransactionKind } from '@/services';

const KIND_ICON: Record<TransactionKind, LucideIcon> = {
  topup: ArrowDownLeft,
  payment: Package,
  refund: RotateCcw,
  withdrawal: ArrowUpRight,
  tip: HandCoins,
  cashback: Gift,
  transfer: Send,
};

// Row box shared by TransactionRow and TransactionRowSkeleton.
export const TRANSACTION_ROW = { thumb: 44, frame: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, minHeight: 64 } } as const;

export function TransactionRow({ tx, onPress }: { tx: Transaction; onPress?: () => void }) {
  const { colors, radius } = useTheme();
  const incoming = tx.direction === 'in';
  const amount = formatMoney(tx.amount, { sign: tx.direction });
  return (
    <PressableScale radius={radius.md}
      onPress={onPress}
      disabled={!onPress}
      haptic="selection"
      scaleTo={0.985}
      accessibilityLabel={`${tx.title}, ${amount}, ${tx.status}`}
      contentStyle={TRANSACTION_ROW.frame}
    >
      <View style={{ width: TRANSACTION_ROW.thumb, height: TRANSACTION_ROW.thumb, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: incoming ? colors.successSoft : colors.sunken }}>
        <Icon icon={KIND_ICON[tx.kind]} size="md" color={incoming ? 'success' : 'text'} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {tx.title}
        </Text>
        <Text variant="footnote" color="textMuted" numberOfLines={1}>
          {tx.status === 'completed' ? formatRelative(tx.at) : tx.status === 'pending' ? 'Pending' : 'Failed'} · {tx.subtitle}
        </Text>
      </View>
      <Text variant="bodyStrong" color={incoming ? 'success' : tx.status === 'failed' ? 'textSubtle' : 'text'} tabular>
        {amount}
      </Text>
    </PressableScale>
  );
}

export function TransactionRowSkeleton() {
  const { radius } = useTheme();
  return (
    <View style={TRANSACTION_ROW.frame} testID="transaction-row-skeleton">
      <Skeleton width={TRANSACTION_ROW.thumb} height={TRANSACTION_ROW.thumb} radius={radius.md} />
      <View style={{ flex: 1, gap: 2 }}>
        <SkeletonLine variant="bodyStrong" width="65%" />
        <SkeletonLine variant="footnote" width="45%" />
      </View>
      <SkeletonLine variant="bodyStrong" width={64} />
    </View>
  );
}
