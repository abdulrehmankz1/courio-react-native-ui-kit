import { router } from 'expo-router';
import { BadgePercent, Bike, CheckCheck, Package, ShieldCheck, Wallet, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AsyncView } from '@/components';
import { Divider, Icon, IconButton, PressableScale, Screen, SectionLabel, Skeleton, SkeletonLine, Text, toast, useTheme } from '@/design-system';
import { EmptyNotifications } from '@/illustrations';
import { useEntering, useExiting, useLayoutTransition } from '@/motion';
import { formatRelative, getOrders, useService, type AppNotification, type NotificationKind } from '@/services';
import { useInboxStore } from '@/store';

import { isLive } from '../orders/order-rules';
import { SwipeToDismiss } from './components/SwipeToDismiss';
import { groupByDay, targetOf } from './notifications-logic';
import { useInbox } from './use-inbox';

const KIND_ICON: Record<NotificationKind, LucideIcon> = { order: Package, promo: BadgePercent, wallet: Wallet, system: ShieldCheck, rider: Bike };
// Icon tile shared by the row, its divider inset and the skeleton.
const NOTE_ICON = 40;

function useGroupCard() {
  const { colors, radius } = useTheme();
  return { borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface } as const;
}

function NotificationRow({ n, onOpen }: { n: AppNotification; onOpen: () => void }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <PressableScale radius={0} onPress={onOpen} scaleTo={1} haptic="selection" accessibilityLabel={`${n.read ? '' : 'Unread. '}${n.title}. ${n.body}`} accessibilityHint="Swipe left to dismiss">
      <View style={{ flexDirection: 'row', gap: spacing.md, padding: spacing.lg, backgroundColor: colors.surface }}>
        <View style={{ width: NOTE_ICON, height: NOTE_ICON, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon icon={KIND_ICON[n.kind]} size="md" color={n.read ? 'textMuted' : 'primary'} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Text variant="callout" weight={n.read ? 'semibold' : 'bold'} style={{ flex: 1 }} numberOfLines={2}>
              {n.title}
            </Text>
            <Text variant="caption" color={n.read ? 'textSubtle' : 'primary'}>
              {formatRelative(n.at)}
            </Text>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: n.read ? 'transparent' : colors.primaryStrong }} />
          </View>
          <Text variant="subhead" color="textMuted" numberOfLines={2} style={{ paddingEnd: spacing.lg }}>
            {n.body}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}

function NotificationRowSkeleton() {
  const { spacing, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: spacing.md, padding: spacing.lg }}>
      <Skeleton width={NOTE_ICON} height={NOTE_ICON} radius={radius.md} />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <SkeletonLine variant="callout" width="70%" />
          </View>
          <SkeletonLine variant="caption" width={36} />
        </View>
        <View style={{ paddingEnd: spacing.lg }}>
          <SkeletonLine variant="subhead" lines={2} lastWidth="55%" />
        </View>
      </View>
    </View>
  );
}

// Mirrors the day groups: label, then a card of icon rows with inset dividers.
function NotificationsSkeleton({ groups = [3, 2] }: { groups?: number[] }) {
  const { spacing } = useTheme();
  const card = useGroupCard();
  return (
    <View style={{ gap: spacing.xl }} accessibilityLabel="Loading notifications" accessibilityRole="progressbar">
      {groups.map((count, g) => (
        <View key={g} style={{ gap: spacing.sm }}>
          <SkeletonLine variant="overline" width={64} />
          <View style={card}>
            {Array.from({ length: count }, (_, i) => (
              <View key={i}>
                {i > 0 ? <Divider inset={spacing.lg + NOTE_ICON + spacing.md} /> : null}
                <NotificationRowSkeleton />
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

export function NotificationsScreen() {
  const { spacing, illustration } = useTheme();
  const card = useGroupCard();
  const entering = useEntering();
  const exiting = useExiting();
  const layout = useLayoutTransition();
  const { state, markRead } = useInbox();
  const active = useService(() => getOrders('active'), []);
  const liveIds = (active.data ?? []).filter((o) => isLive(o.status)).map((o) => o.id);
  const unread = state.data?.filter((n) => !n.read) ?? [];

  const markAll = () => {
    const ids = unread.map((n) => n.id);
    markRead(ids);
    toast.success(`${ids.length} marked as read`);
  };
  const open = (n: AppNotification) => {
    if (!n.read) markRead([n.id]);
    const href = targetOf(n, liveIds);
    if (href) router.push(href);
  };
  const dismiss = (n: AppNotification) => {
    useInboxStore.getState().dismiss(n.id);
    toast.show({ title: 'Notification removed', action: { label: 'Undo', onPress: () => useInboxStore.getState().restore(n.id) } });
  };

  return (
    <Screen
      header={{ title: 'Notifications', variant: 'large', back: true, right: <IconButton icon={CheckCheck} label="Mark all as read" disabled={!unread.length} onPress={markAll} /> }}
      refreshing={state.loading && state.data !== undefined}
      onRefresh={state.refetch}
      gap="xl"
    >
      <AsyncView
        state={state}
        skeleton={<NotificationsSkeleton />}
        isEmpty={(l) => l.length === 0}
        empty={{ illustration: <EmptyNotifications width={200} palette={illustration} />, title: 'You are all caught up', message: 'Delivery updates, offers and wallet activity will appear here.' }}
      >
        {(list) => (
          <View style={{ gap: spacing.xl }}>
            {groupByDay(list).map((g, gi) => (
              <Animated.View key={g.key} layout={layout} entering={entering(gi)} style={{ gap: spacing.sm }}>
                <SectionLabel>{g.title}</SectionLabel>
                <View style={card}>
                  {g.items.map((n, i) => (
                    <Animated.View key={n.id} layout={layout} exiting={exiting}>
                      {i > 0 ? <Divider inset={spacing.lg + NOTE_ICON + spacing.md} /> : null}
                      <SwipeToDismiss onDismiss={() => dismiss(n)} radius={0}>
                        <NotificationRow n={n} onOpen={() => open(n)} />
                      </SwipeToDismiss>
                    </Animated.View>
                  ))}
                </View>
              </Animated.View>
            ))}
          </View>
        )}
      </AsyncView>
    </Screen>
  );
}
