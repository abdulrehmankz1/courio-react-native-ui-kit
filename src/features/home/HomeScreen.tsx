import { router } from 'expo-router';
import { View } from 'react-native';

import { AsyncView, PromoCarousel, PromoCarouselSkeleton, SectionHeader } from '@/components';
import { Screen, useTheme } from '@/design-system';
import { promoArt, serviceHref, SERVICE_CONTENT } from '@/features/discovery';
import { serviceIcons } from '@/illustrations';
import { StaggerItem } from '@/motion';

import { ActiveShipmentCard, ActiveShipmentCardSkeleton } from './components/ActiveShipmentCard';
import { HomeHeader, QuickActions, RecentActivity, RecentActivitySkeleton, SearchPill, ServiceRail, ServiceRailSkeleton, WalletStrip, WalletStripSkeleton } from './components/HomeParts';
import { useHomeData } from './use-home-data';

// Moving keeps its own screen and offer; Home leads with everyday sending.
const HOME_SERVICES = ['courier', 'car', 'international', 'truck', 'ride'] as const;
const HOME_OFFERS = ['pr_first', 'pr_locker', 'pr_intl', 'pr_plus'];

export function HomeScreen() {
  const { spacing, illustration } = useTheme();
  const { me, home, wallet, promos, services, tracking, recent, unread, refreshing, refresh } = useHomeData();

  return (
    <Screen header={false} background="hero" gap="xl" refreshing={refreshing} onRefresh={refresh} refreshLabel="Refreshing your deliveries">
      <View style={{ gap: spacing.lg, paddingTop: spacing.sm }}>
        <StaggerItem index={0} preset="fadeDown">
          <HomeHeader user={me} home={home} unread={unread} />
        </StaggerItem>
        <StaggerItem index={1} preset="fadeDown">
          <SearchPill />
        </StaggerItem>
      </View>

      {tracking.data || tracking.loading || tracking.error ? (
        <StaggerItem index={2}>
          <AsyncView state={tracking} skeleton={<ActiveShipmentCardSkeleton />}>
            {(t) => <ActiveShipmentCard tracking={t} />}
          </AsyncView>
        </StaggerItem>
      ) : null}

      <StaggerItem index={3} style={{ gap: spacing.md }}>
        <SectionHeader title="Send with Courio" actionLabel="Map view" onAction={() => router.push('/home/map')} />
        <AsyncView state={services} skeleton={<ServiceRailSkeleton />}>
          {(list) => (
            <ServiceRail
              items={HOME_SERVICES.flatMap((type) => {
                const s = list.find((x) => x.type === type);
                if (!s) return [];
                const Art = serviceIcons[SERVICE_CONTENT[type].art];
                return [{ id: s.id, title: s.title, subtitle: s.subtitle, href: serviceHref(type), art: <Art size={68} palette={illustration} /> }];
              })}
            />
          )}
        </AsyncView>
        <QuickActions />
      </StaggerItem>

      <View style={{ gap: spacing.md }}>
        <SectionHeader title="For you" actionLabel="All offers" onAction={() => router.push('/promos')} />
        <AsyncView state={promos} skeleton={<PromoCarouselSkeleton />}>
          {(list) => (
            <PromoCarousel
              slides={list
                .filter((p) => HOME_OFFERS.includes(p.id))
                .map((p) => ({
                  id: p.id,
                  eyebrow: p.discountLabel,
                  title: p.title,
                  subtitle: p.subtitle,
                  ctaLabel: 'View offer',
                  tone: p.tone === 'primary' ? 'surface' : p.tone,
                  art: promoArt(p, 104, illustration),
                  onPress: () => router.push({ pathname: '/promos/[id]', params: { id: p.id } }),
                }))}
            />
          )}
        </AsyncView>
      </View>

      <AsyncView state={wallet} skeleton={<WalletStripSkeleton />}>
        {(w) => <WalletStrip wallet={w} />}
      </AsyncView>

      <View style={{ gap: spacing.md }}>
        <SectionHeader title="Recent activity" onAction={() => router.push('/orders')} />
        <AsyncView state={recent} skeleton={<RecentActivitySkeleton />} isEmpty={(l) => l.length === 0} empty={{ title: 'No deliveries yet', message: 'Your finished deliveries will show up here.' }}>
          {(list) => <RecentActivity orders={list} />}
        </AsyncView>
      </View>
    </Screen>
  );
}
