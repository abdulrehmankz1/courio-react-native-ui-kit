import { router } from 'expo-router';
import { Check, CircleCheck, Crown } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncView } from '@/components';
import { AnimatedNumber, Button, ButtonSkeleton, PressableScale, Screen, SegmentedControl, SkeletonLine, TagSkeleton, Text, useTheme, IconLabel } from '@/design-system';
import { StaggerItem } from '@/motion';
import { amountProps, convertMoney, formatMoney, getPlans, useService, type Currency, type Plan } from '@/services';
import { useCurrency } from '@/store';

import { makeReference } from './success';

type Cycle = 'monthly' | 'yearly';

// Plan prices follow the Settings currency like quotes; only the wallet itself stays in USD.
const inCurrency = (plan: Plan, currency: Currency): Plan => ({ ...plan, monthly: convertMoney(plan.monthly, currency), yearly: convertMoney(plan.yearly, currency) });

const perMonth = (plan: Plan, cycle: Cycle) => (cycle === 'monthly' ? plan.monthly.amount : plan.yearly.amount / 12);
const savings = (plans: Plan[]) => {
  const plus = plans.find((p) => p.highlight);
  return plus && plus.monthly.amount > 0 ? Math.round((1 - plus.yearly.amount / (plus.monthly.amount * 12)) * 100) : 0;
};

function Perks({ perks, onPrimary }: { perks: string[]; onPrimary?: boolean }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      {perks.map((p) => (
        <IconLabel key={p} icon={Check} iconColor={onPrimary ? 'onPrimary' : 'success'} label={p} variant="callout" color={onPrimary ? 'onPrimary' : 'text'} fill />
      ))}
    </View>
  );
}

function PlanPrice({ plan, cycle, onPrimary }: { plan: Plan; cycle: Cycle; onPrimary?: boolean }) {
  const { spacing } = useTheme();
  const price = perMonth(plan, cycle);
  const tone = onPrimary ? 'onPrimary' : 'text';
  if (plan.monthly.amount === 0) return <Text variant="title1" color={tone}>Free</Text>;
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs }}>
        <AnimatedNumber value={price} from={price} duration={500} {...amountProps(plan.monthly.currency)} variant="title1" color={tone} />
        <Text variant="subhead" color={onPrimary ? 'onPrimary' : 'textMuted'}>
          / month
        </Text>
      </View>
      <Text variant="footnote" color={onPrimary ? 'onPrimary' : 'textSubtle'}>
        {plan.monthly.amount === 0 ? 'No monthly fee' : cycle === 'yearly' ? `Billed ${formatMoney(plan.yearly)} per year` : 'Billed monthly, cancel anytime'}
      </Text>
    </View>
  );
}

function PerksSkeleton({ count }: { count: number }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      {Array.from({ length: count }, (_, i) => (
        <SkeletonLine key={i} variant="callout" width={i % 2 ? '55%' : '70%'} />
      ))}
    </View>
  );
}

function PriceSkeleton() {
  return (
    <View style={{ gap: 2 }}>
      <SkeletonLine variant="title1" width={140} />
      <SkeletonLine variant="footnote" width={160} />
    </View>
  );
}

// Mirrors the hero plan card and the two outlined plan cards.
function PlansSkeleton() {
  const { colors, spacing, radius } = useTheme();
  return (
    <>
      <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <SkeletonLine variant="title3" width={120} />
          <TagSkeleton width={110} />
        </View>
        <SkeletonLine variant="callout" width="70%" />
        <PriceSkeleton />
        <PerksSkeleton count={4} />
      </View>
      {[0, 1].map((i) => (
        <View key={i} style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, borderWidth: 2, borderColor: colors.line }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
            <View style={{ flex: 1, gap: 2 }}>
              <SkeletonLine variant="headline" width="50%" />
              <SkeletonLine variant="subhead" width="75%" />
            </View>
            <PriceSkeleton />
          </View>
          <PerksSkeleton count={i === 0 ? 3 : 4} />
        </View>
      ))}
    </>
  );
}

export function PlansScreen() {
  const { colors, spacing, radius } = useTheme();
  const currency = useCurrency();
  const plans = useService(() => getPlans(currency), [currency]);
  const [cycle, setCycle] = useState<Cycle>('yearly');
  const [selected, setSelected] = useState<string>('plan_plus');
  const list = (plans.data ?? []).map((p) => inCurrency(p, currency));
  const hero = list.find((p) => p.highlight);
  const others = list.filter((p) => !p.highlight);
  const current = list.find((p) => p.id === selected);

  const cta = () => {
    if (!current) return;
    if (current.id === 'plan_plus') {
      router.replace({ pathname: '/wallet/success', params: { kind: 'plan', amount: String(cycle === 'yearly' ? current.yearly.amount : current.monthly.amount), currency: current.monthly.currency, detail: `${current.name} · ${cycle}`, ref: makeReference('CRP'), trial: '7' } });
    } else if (current.id === 'plan_business') router.push('/business');
    else router.back();
  };

  return (
    <Screen
      header={{ title: 'Courio Plus' }}
      gap="xl"
      footer={
        current ? (
          <Button
            label={current.id === 'plan_plus' ? 'Start 7-day free trial' : current.id === 'plan_business' ? 'Open business tools' : 'Stay on Basic'}
            onPress={cta}
            leftIcon={current.id === 'plan_plus' ? Crown : undefined}
          />
        ) : plans.loading ? (
          <ButtonSkeleton />
        ) : null
      }
    >
      <View style={{ gap: spacing.sm }}>
        <Text variant="title2">Send more, pay less</Text>
        <Text variant="body" color="textMuted">
          Plus removes service fees and puts you first in line for couriers.
        </Text>
      </View>
      <SegmentedControl
        accessibilityLabel="Billing period"
        options={[
          { value: 'monthly', label: 'Monthly' },
          { value: 'yearly', label: list.length ? `Yearly · Save ${savings(list)}%` : 'Yearly' },
        ]}
        value={cycle}
        onChange={setCycle}
      />
      <AsyncView state={plans} skeleton={<PlansSkeleton />}>
        {() => (
          <>
            {hero ? (
              <StaggerItem>
                <PressableScale
                  onPress={() => setSelected(hero.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: selected === hero.id }}
                  accessibilityLabel={`${hero.name}, ${formatMoney({ amount: perMonth(hero, cycle), currency: hero.monthly.currency })} per month`}
                  scaleTo={0.985}
                  contentStyle={{ backgroundColor: colors.primaryFill, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.lg }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text variant="title3" color="onPrimary">
                      {hero.name}
                    </Text>
                    <View style={{ backgroundColor: colors.onPrimary, borderRadius: radius.pill, paddingHorizontal: spacing.sm + 2, paddingVertical: spacing.xs }}>
                      <IconLabel label="Most popular" icon={selected === hero.id ? CircleCheck : undefined} variant="footnote" weight="bold" color="primaryText" />
                    </View>
                  </View>
                  <Text variant="callout" color="onPrimary">
                    {hero.tagline}
                  </Text>
                  <PlanPrice plan={hero} cycle={cycle} onPrimary />
                  <Perks perks={hero.perks} onPrimary />
                </PressableScale>
              </StaggerItem>
            ) : null}
            {others.map((plan, i) => (
              <StaggerItem key={plan.id} index={i + 1}>
                <PressableScale
                  onPress={() => setSelected(plan.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: selected === plan.id }}
                  accessibilityLabel={`${plan.name}, ${plan.tagline}`}
                  scaleTo={0.985}
                  contentStyle={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, borderWidth: 2, borderColor: selected === plan.id ? colors.primaryStrong : colors.line }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text variant="headline">{plan.name}</Text>
                      <Text variant="subhead" color="textMuted">
                        {plan.tagline}
                      </Text>
                    </View>
                    <PlanPrice plan={plan} cycle={cycle} />
                  </View>
                  <Perks perks={plan.perks} />
                </PressableScale>
              </StaggerItem>
            ))}
          </>
        )}
      </AsyncView>
    </Screen>
  );
}
