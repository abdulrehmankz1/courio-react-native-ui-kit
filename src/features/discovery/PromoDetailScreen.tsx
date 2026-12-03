import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { CalendarClock, Check, Copy } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { AsyncView } from '@/components';
import { Button, Card, IconLabel, PressableScale, Screen, Skeleton, SkeletonLine, Text, toast, useTheme } from '@/design-system';
import { springs, StaggerItem, useReduceMotion } from '@/motion';
import { formatDate, getPromo, type Promo, useService } from '@/services';
import { useCurrency, useSendDraftStore } from '@/store';

import { PromoShareButton } from './components/PromoShareButton';
import { serviceHref } from './service-content';
import { promoArt } from './use-service-art';

const HERO = 260;

function PromoHero({ promo }: { promo: Promo }) {
  const { colors, radius, illustration } = useTheme();
  const reduce = useReduceMotion();
  const open = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    open.set(reduce ? 1 : withSpring(1, springs.gentle));
  }, [open, reduce]);
  const panel = useAnimatedStyle(() => ({
    height: interpolate(open.value, [0, 1], [168, HERO]),
    borderRadius: interpolate(open.value, [0, 1], [radius.xl, radius.xl + 8]),
    transform: [{ scale: interpolate(open.value, [0, 1], [0.92, 1]) }],
  }));
  const art = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(open.value, [0, 1], [90, 0]) }, { translateY: interpolate(open.value, [0, 1], [-20, 0]) }, { scale: interpolate(open.value, [0, 1], [0.6, 1]) }] }));
  const bg = colors.peach;
  return (
    <Animated.View style={[{ backgroundColor: bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, panel]}>
      <Animated.View style={art}>
        {promoArt(promo, 190, illustration)}
      </Animated.View>
    </Animated.View>
  );
}

function PromoBody({ promo }: { promo: Promo }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <>
      <PromoHero promo={promo} />
      <StaggerItem index={1} style={{ gap: spacing.sm }}>
        <Text variant="overline" color="primary" uppercase>
          {promo.discountLabel}
        </Text>
        <Text variant="largeTitle">{promo.title}</Text>
        <Text variant="body" color="textMuted">
          {promo.subtitle}
        </Text>
      </StaggerItem>
      <StaggerItem index={2}>
        <PressableScale
          radius={radius.lg}
          haptic="selection"
          scaleTo={0.98}
          onPress={async () => {
            await Clipboard.setStringAsync(promo.code);
            toast.success(`${promo.code} copied`);
          }}
          accessibilityLabel={`Promo code ${promo.code}. Copy`}
          contentStyle={{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primaryStrong, borderRadius: radius.lg, paddingVertical: spacing.lg, alignItems: 'center', gap: spacing.xs, backgroundColor: colors.peachSoft }}
        >
          <Text variant="caption" color="textMuted">
            Promo code
          </Text>
          <IconLabel label={promo.code} trailingIcon={Copy} variant="title1" color="primary" iconColor="primary" labelStyle={{ letterSpacing: 3 }} />
        </PressableScale>
      </StaggerItem>
      <StaggerItem index={3}>
        <Card padding="lg">
          <View style={{ gap: spacing.md }}>
            <IconLabel icon={CalendarClock} iconColor="primary" variant="bodyStrong" label={`Valid until ${formatDate(promo.validUntil, { weekday: true })}`} />
            {promo.terms.map((t) => (
              <IconLabel key={t} icon={Check} iconColor="success" variant="subhead" color="textMuted" align="start" label={t} />
            ))}
          </View>
        </Card>
      </StaggerItem>
    </>
  );
}

// Mirrors PromoBody: hero, headline block, code box and terms card.
function PromoDetailSkeleton() {
  const { colors, spacing, radius } = useTheme();
  return (
    <>
      <Skeleton height={HERO} radius={radius.xl + 8} />
      <View style={{ gap: spacing.sm }}>
        <SkeletonLine variant="overline" width={72} />
        <SkeletonLine variant="largeTitle" lines={2} width="90%" lastWidth="55%" />
        <SkeletonLine variant="body" lines={2} lastWidth="70%" />
      </View>
      <View style={{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.line, borderRadius: radius.lg, paddingVertical: spacing.lg, alignItems: 'center', gap: spacing.xs }}>
        <SkeletonLine variant="caption" width={72} align="center" />
        <SkeletonLine variant="title1" width={160} align="center" />
      </View>
      <Card padding="lg">
        <View style={{ gap: spacing.md }}>
          <SkeletonLine variant="bodyStrong" width="70%" />
          <SkeletonLine variant="subhead" width="85%" />
          <SkeletonLine variant="subhead" width="60%" />
        </View>
      </Card>
    </>
  );
}

export function PromoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const currency = useCurrency();
  const state = useService(() => getPromo(id, currency), [id, currency]);
  const promo = state.data;

  const use = () => {
    if (!promo) return;
    useSendDraftStore.getState().setExtras({ coupon: promo.code });
    toast.success(`${promo.code} added`, 'It applies at checkout automatically');
    router.push(promo.service ? serviceHref(promo.service) : '/send');
  };

  return (
    <Screen
      header={{ title: 'Offer', back: true, right: <PromoShareButton promo={promo} /> }}
      footer={promo ? <Button label="Use this offer" onPress={use} /> : undefined}
    >
      <AsyncView state={state} skeleton={<PromoDetailSkeleton />}>
        {(p) => <PromoBody promo={p} />}
      </AsyncView>
    </Screen>
  );
}
