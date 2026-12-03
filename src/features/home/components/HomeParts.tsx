import { router, type Href } from 'expo-router';
import { Bell, Calculator, ChevronDown, CircleX, Hash, type LucideIcon, PackageCheck, ScanLine, Search, Undo2 } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AnimatedNumber, Button, ButtonSkeleton, Card, Chip, HScroll, IconButton, IconLabel, ListGroup, ListRow, ListRowSkeleton, PressableScale, Skeleton, SkeletonLine, Tag, Text, useLtrRun, useTextMetrics, useTheme, wordFit } from '@/design-system';
import { MeAvatar } from '@/components';
import { currencyDigits, currencySymbol, formatMoney, formatNumber, formatRelative, type Address, type Order, type OrderStatus, type User, type Wallet } from '@/services';

export function HomeHeader({ user, home, unread }: { user?: User; home?: Address; unread: number }) {
  const { spacing, radius } = useTheme();
  const place = home ? `${home.area}, ${home.city}` : user?.city ?? ' ';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <PressableScale radius={radius.pill} onPress={() => router.push('/profile')} accessibilityLabel={`Open profile${user ? `, ${user.name}` : ''}`} scaleTo={0.92}>
        <MeAvatar name={user?.name ?? 'Courio'} size="md" ring />
      </PressableScale>
      <PressableScale radius={radius.md} onPress={() => router.push('/addresses')} haptic="selection" scaleTo={0.98} accessibilityLabel={`Delivering from ${place}. Change address`} style={{ flex: 1 }}>
        <Text variant="footnote" color="textMuted">
          {user ? `Hi ${user.firstName}, sending from` : 'Sending from'}
        </Text>
        <IconLabel label={place} trailingIcon={ChevronDown} iconColor="primary" variant="headline" numberOfLines={2} />
      </PressableScale>
      <IconButton icon={Bell} label={unread ? `Notifications, ${unread} unread` : 'Notifications'} variant="surface" badge={unread || undefined} onPress={() => router.push('/notifications')} />
    </View>
  );
}

export function SearchPill({ placeholder = 'Search parcels, places, help' }: { placeholder?: string }) {
  const { colors, spacing, radius, layout, isDark, shadow } = useTheme();
  return (
    <PressableScale
      onPress={() => router.push('/search')}
      scaleTo={0.98}
      haptic="selection"
      accessibilityRole="search"
      accessibilityLabel="Search"
      contentStyle={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        height: layout.inputHeight - 4,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.pill,
        backgroundColor: colors.surface,
        borderWidth: isDark ? 1 : 0,
        borderColor: colors.line,
        ...(isDark ? {} : shadow('sm')),
      }}
    >
      <IconLabel icon={Search} variant="body" color="textSubtle" numberOfLines={1} fill gap="md" label={placeholder} />
    </PressableScale>
  );
}

// Tools only: sending starts from the tab bar Send button and the service rail.
const QUICK: readonly { label: string; icon: LucideIcon; href: Href }[] = [
  { label: 'Price check', icon: Calculator, href: '/quote' },
  { label: 'Scan label', icon: ScanLine, href: '/scan' },
  { label: 'Track a code', icon: Hash, href: '/track/guest' },
];

export function QuickActions() {
  return (
    <HScroll>
      {QUICK.map((q) => (
        <Chip key={q.label} label={q.label} icon={q.icon} onPress={() => router.push(q.href)} />
      ))}
    </HScroll>
  );
}

export type ServiceCardItem = { id: string; title: string; subtitle: string; badge?: string; href: Href; art: ReactNode };

const RAIL_CARD_WIDTH = 148;
const RAIL_ART_H = 76;

// Cards widen with text size so long words never break mid-word.
function useRailCardWidth() {
  const { textScale } = useTheme();
  return RAIL_CARD_WIDTH * Math.min(useTextMetrics('footnote').scale * textScale, 1.6);
}

export function ServiceRail({ items }: { items: readonly ServiceCardItem[] }) {
  const { colors, spacing, radius } = useTheme();
  const width = useRailCardWidth();
  return (
    <HScroll>
      {items.map((s) => (
        <PressableScale
          key={s.id}
          radius={radius.lg}
          onPress={() => router.push(s.href)}
          scaleTo={0.96}
          accessibilityLabel={`${s.title}, ${s.subtitle}${s.badge ? `, ${s.badge}` : ''}`}
          contentStyle={{ width, minHeight: 176, padding: spacing.md, gap: spacing.xs, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}
        >
          <View style={{ height: RAIL_ART_H, borderRadius: radius.md, backgroundColor: colors.peachSoft, alignItems: 'center', justifyContent: 'center' }}>{s.art}</View>
          <Text variant="bodyStrong" {...wordFit(s.title)} style={{ marginTop: spacing.xs }}>
            {s.title}
          </Text>
          <Text variant="footnote" color="textMuted">
            {s.subtitle}
          </Text>
          {s.badge ? <Tag label={s.badge} tone="success" /> : null}
        </PressableScale>
      ))}
    </HScroll>
  );
}

export function WalletStrip({ wallet }: { wallet: Wallet }) {
  const { spacing } = useTheme();
  const { balance } = wallet;
  return (
    <Card padding="lg" radius="xl">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <PressableScale onPress={() => router.push('/wallet')} haptic="selection" scaleTo={0.98} accessibilityLabel={`Courio Wallet, ${formatMoney(balance)}. Open wallet`} style={{ flex: 1 }} contentStyle={{ gap: 2 }}>
          <Text variant="overline" color="textSubtle" uppercase>
            Courio Wallet
          </Text>
          <AnimatedNumber value={balance.amount} prefix={currencySymbol(balance.currency)} decimals={currencyDigits(balance.currency)} duration={1100} variant="title1" />
          <Text variant="footnote" color="textMuted" numberOfLines={1}>
            {formatNumber(wallet.points)} points · +{formatMoney(wallet.cashbackThisMonth)} cashback this month
          </Text>
        </PressableScale>
        <Button label="Top up" size="sm" variant="secondary" fullWidth={false} onPress={() => router.push('/wallet/topup')} />
      </View>
    </Card>
  );
}

const STATUS_ICON: Partial<Record<OrderStatus, LucideIcon>> = { delivered: PackageCheck, cancelled: CircleX, returned: Undo2 };

const activityTitle = (o: Order) =>
  o.status === 'delivered' ? `Delivered to ${o.drop.label}` : o.status === 'returned' ? `Returned from ${o.drop.city}` : `Cancelled · ${o.drop.city}`;

export function RecentActivity({ orders }: { orders: readonly Order[] }) {
  const ltr = useLtrRun();
  return (
    <ListGroup>
      {orders.map((o) => (
        <ListRow
          key={o.id}
          icon={STATUS_ICON[o.status] ?? PackageCheck}
          iconColor={o.status === 'delivered' ? 'success' : 'textMuted'}
          title={activityTitle(o)}
          subtitle={`${ltr(o.code)} · ${formatRelative(o.createdAt)}`}
          value={formatMoney(o.total)}
          onPress={() => router.push({ pathname: '/orders/[id]', params: { id: o.id } })}
        />
      ))}
    </ListGroup>
  );
}

export function ServiceRailSkeleton({ count = 3 }: { count?: number }) {
  const { colors, spacing, radius } = useTheme();
  const width = useRailCardWidth();
  return (
    <HScroll>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} testID="service-card-skeleton" style={{ width, minHeight: 176, padding: spacing.md, gap: spacing.xs, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
          <Skeleton height={RAIL_ART_H} radius="md" />
          <View style={{ marginTop: spacing.xs }}>
            <SkeletonLine variant="bodyStrong" width="60%" />
          </View>
          <SkeletonLine variant="footnote" lines={2} lastWidth="55%" />
        </View>
      ))}
    </HScroll>
  );
}

export function WalletStripSkeleton() {
  const { spacing } = useTheme();
  return (
    <Card padding="lg" radius="xl">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ flex: 1, gap: 2 }}>
          <SkeletonLine variant="overline" width={110} />
          <SkeletonLine variant="title1" width={150} />
          <SkeletonLine variant="footnote" width="85%" />
        </View>
        <ButtonSkeleton size="sm" width={88} />
      </View>
    </Card>
  );
}

export function RecentActivitySkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <ListGroup>
      {Array.from({ length: rows }, (_, i) => (
        <ListRowSkeleton key={i} value />
      ))}
    </ListGroup>
  );
}
