import { router } from 'expo-router';
import { ChevronRight, Clock, TicketPercent } from 'lucide-react-native';
import { View } from 'react-native';

import { AsyncView, PromoCard, PromoCardSkeleton } from '@/components';
import { Icon, IconLabel, PressableScale, Screen, SectionLabel, SkeletonLine, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { formatRelative, getPromos, useService, type Promo } from '@/services';
import { useCurrency } from '@/store';

import { promoArt } from './use-service-art';

const open = (p: Promo) => router.push({ pathname: '/promos/[id]', params: { id: p.id } });

// Coupon box shared by the ticket and its skeleton.
const TICKET_STUB = 88;

function useTicketFrame() {
  const { colors, radius } = useTheme();
  return { flexDirection: 'row', alignItems: 'stretch', borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' } as const;
}

// Secondary offers read as coupon tickets: art stub, a perforated edge, then the code and expiry.
function CouponTicket({ promo }: { promo: Promo }) {
  const { colors, spacing, radius, illustration } = useTheme();
  const frame = useTicketFrame();
  return (
    <PressableScale
      radius={radius.lg}
      onPress={() => open(promo)}
      scaleTo={0.98}
      accessibilityLabel={`${promo.discountLabel}. ${promo.title}. Code ${promo.code}, ends ${formatRelative(promo.validUntil)}`}
      contentStyle={frame}
    >
      <View style={{ width: TICKET_STUB, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.peachSoft }}>{promoArt(promo, 64, illustration)}</View>
      <View style={{ width: 1, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: colors.lineStrong, marginVertical: spacing.sm }} />
      <View style={{ flex: 1, padding: spacing.md, gap: spacing.xs }}>
        <Text variant="overline" color="primary" uppercase>
          {promo.discountLabel}
        </Text>
        <Text variant="bodyStrong" numberOfLines={2}>
          {promo.title}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.xxs }}>
          <IconLabel icon={TicketPercent} iconColor="textSubtle" variant="footnote" weight="bold" color="textMuted" label={promo.code} />
          <IconLabel icon={Clock} iconColor="textSubtle" variant="footnote" color="textMuted" label={`Ends ${formatRelative(promo.validUntil)}`} />
        </View>
      </View>
      <View style={{ justifyContent: 'center', paddingEnd: spacing.md }}>
        <Icon icon={ChevronRight} size="md" color="textSubtle" />
      </View>
    </PressableScale>
  );
}

function CouponTicketSkeleton() {
  const { colors, spacing } = useTheme();
  const frame = useTicketFrame();
  return (
    <View style={frame}>
      <View style={{ width: TICKET_STUB, backgroundColor: colors.peachSoft }} />
      <View style={{ width: 1, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: colors.lineStrong, marginVertical: spacing.sm }} />
      <View style={{ flex: 1, padding: spacing.md, gap: spacing.xs }}>
        <SkeletonLine variant="overline" width={64} />
        <SkeletonLine variant="bodyStrong" width="80%" />
        <SkeletonLine variant="footnote" width="60%" />
      </View>
    </View>
  );
}

// Mirrors the loaded list (lead PromoCard frame, section label, coupon tickets) so nothing shifts on load.
function PromosSkeleton({ tickets = 4 }: { tickets?: number }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }} accessibilityLabel="Loading offers" accessibilityRole="progressbar">
      <PromoCardSkeleton />
      <SectionLabel>More offers</SectionLabel>
      {Array.from({ length: tickets }, (_, i) => (
        <CouponTicketSkeleton key={i} />
      ))}
    </View>
  );
}

export function PromosScreen() {
  const { spacing, illustration } = useTheme();
  const currency = useCurrency();
  const state = useService(() => getPromos(currency), [currency]);
  return (
    <Screen header={{ title: 'Offers', variant: 'large', back: true }} refreshing={state.loading && state.data !== undefined} onRefresh={state.refetch}>
      <AsyncView state={state} skeleton={<PromosSkeleton />} isEmpty={(l) => l.length === 0} empty={{ icon: TicketPercent, title: 'No offers right now', message: 'New deals land here first. Check back after the weekend.' }}>
        {(list) => {
          const [lead, ...rest] = list;
          return (
            <View style={{ gap: spacing.md }}>
              <StaggerItem index={0}>
                <PromoCard
                  eyebrow={lead.discountLabel}
                  title={lead.title}
                  subtitle={lead.subtitle}
                  ctaLabel="See details"
                  tone={lead.tone === 'primary' ? 'surface' : lead.tone}
                  art={promoArt(lead, 104, illustration)}
                  onPress={() => open(lead)}
                />
              </StaggerItem>
              <SectionLabel>More offers</SectionLabel>
              {rest.map((p, i) => (
                <StaggerItem key={p.id} index={i + 1}>
                  <CouponTicket promo={p} />
                </StaggerItem>
              ))}
            </View>
          );
        }}
      </AsyncView>
    </Screen>
  );
}
