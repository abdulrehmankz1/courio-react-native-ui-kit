import { router, useLocalSearchParams } from 'expo-router';
import { BadgeCheck, MessageCircle, Phone, Star } from 'lucide-react-native';
import { View } from 'react-native';

import { SectionHeader } from '@/components';
import { Avatar, Button, Card, Divider, Icon, IconLabel, Screen, Skeleton, SkeletonLine, Tag, TagSkeleton, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { clockNow, DAY_MS, formatDate, formatNumber, type Courier } from '@/services';

import { OrderAsync } from '../orders/components/OrderAsync';
import { ReviewCard, ReviewCardSkeleton } from '../rider/components/ReviewCard';
import { useRouteId } from '../orders/hooks';
import { isLive } from '../orders/order-rules';
import { useCourierContext, type CourierContext } from './hooks/use-courier';


const yearsOn = (c: Courier) => Math.max(0.1, (clockNow() - Date.parse(c.joinedAt)) / (365 * DAY_MS));

function Stat({ value, label, icon }: { value: string; label: string; icon?: boolean }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }} accessible accessibilityLabel={`${value} ${label}`}>
      <IconLabel leading={icon ? <Icon icon={Star} size={18} color="warning" fill="warning" /> : undefined} label={value} variant="title3" tabular />
      <Text variant="footnote" color="textMuted" align="center">
        {label}
      </Text>
    </View>
  );
}

function Profile({ courier, reputation }: CourierContext) {
  const { spacing } = useTheme();
  const years = yearsOn(courier);
  return (
    <>
      <StaggerItem index={0} preset="zoom" style={{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.lg }}>
        <Avatar name={courier.name} uri={courier.avatarUrl} size="xl" ring status="online" />
        <Text variant="title2" align="center">
          {courier.name}
        </Text>
        <Text variant="callout" color="textMuted" align="center">
          {courier.vehicleName} · {courier.plate}
        </Text>
        <View style={{ alignSelf: 'center' }}>
          <Tag label="ID and vehicle verified" tone="success" icon={BadgeCheck} />
        </View>
      </StaggerItem>
      <StaggerItem index={1}>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Stat value={courier.rating.toFixed(2)} label="Rating" icon />
            <Divider vertical />
            <Stat value={formatNumber(courier.trips)} label="Deliveries" />
            <Divider vertical />
            <Stat value={years < 1 ? `${Math.round(years * 12)} mo` : `${years.toFixed(1)} yr`} label="On Courio" />
          </View>
        </Card>
      </StaggerItem>
      <StaggerItem index={2} style={{ gap: spacing.md }}>
        <SectionHeader title="What customers say" subtitle={`From ${formatNumber(reputation.summary.count)} ratings`} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {reputation.summary.praise.map((p) => (
            <Tag key={p.label} tone="primary" label={`${p.label} · ${formatNumber(p.count)}`} />
          ))}
        </View>
        {reputation.reviews.slice(0, 2).map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </StaggerItem>
      <StaggerItem index={3} style={{ gap: spacing.md }}>
        <SectionHeader title="About" />
        <Card variant="filled">
          <View style={{ gap: spacing.md }}>
            <Text variant="body">
              Based in {courier.city}. Speaks {courier.languages.join(', ')}.
            </Text>
            <Text variant="subhead" color="textMuted">
              Courier since {formatDate(courier.joinedAt, { year: true })}. Background check renewed every 12 months.
            </Text>
          </View>
        </Card>
      </StaggerItem>
    </>
  );
}

function StatSkeleton() {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <SkeletonLine variant="title3" width={56} align="center" />
      <SkeletonLine variant="footnote" width={64} align="center" />
    </View>
  );
}

// Mirrors Profile: avatar block, stats card, praise tags with two reviews and the about card.
function ProfileSkeleton() {
  const { spacing, layout } = useTheme();
  return (
    <>
      <View style={{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.lg }}>
        <Skeleton circle={layout.avatarSize.xl} />
        <SkeletonLine variant="title2" width="50%" align="center" />
        <SkeletonLine variant="callout" width="40%" align="center" />
        <TagSkeleton width={170} />
      </View>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <StatSkeleton />
          <Divider vertical />
          <StatSkeleton />
          <Divider vertical />
          <StatSkeleton />
        </View>
      </Card>
      <View style={{ gap: spacing.md }}>
        <View style={{ gap: 2 }}>
          <SkeletonLine variant="title3" width="55%" />
          <SkeletonLine variant="subhead" width="35%" />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {[110, 96, 124].map((w) => (
            <TagSkeleton key={w} width={w} />
          ))}
        </View>
        <ReviewCardSkeleton />
        <ReviewCardSkeleton />
      </View>
      <View style={{ gap: spacing.md }}>
        <SectionHeader title="About" />
        <Card variant="filled">
          <View style={{ gap: spacing.md }}>
            <SkeletonLine variant="body" width="80%" />
            <SkeletonLine variant="subhead" lines={2} lastWidth="60%" />
          </View>
        </Card>
      </View>
    </>
  );
}

export function CourierProfileScreen() {
  const { spacing } = useTheme();
  const id = useRouteId();
  const { order: orderId } = useLocalSearchParams<{ order?: string }>();
  const state = useCourierContext(id, orderId);
  const order = state.data?.order;
  const contact = order && isLive(order.status);
  return (
    <Screen
      background="peach"
      header={{ title: state.data?.courier.name ?? 'Courier', back: true }}
      gap="xl"
      footer={
        contact && order ? (
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button
              label="Message"
              variant="secondary"
              leftIcon={MessageCircle}
              fullWidth={false}
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: '/chat/[id]', params: { id: order.id } })}
            />
            <Button label="Call" leftIcon={Phone} fullWidth={false} style={{ flex: 1 }} onPress={() => router.push({ pathname: '/call/[id]', params: { id: order.id } })} />
          </View>
        ) : undefined
      }
    >
      <OrderAsync state={state} skeleton={<ProfileSkeleton />}>{(data) => <Profile {...data} />}</OrderAsync>
    </Screen>
  );
}
