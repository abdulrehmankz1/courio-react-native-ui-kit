import { router } from 'expo-router';
import { ArrowDownToLine, CreditCard, Crown, HandCoins, Plus, Trophy, WalletCards } from 'lucide-react-native';
import { View } from 'react-native';

import { AsyncView, CARD_ASPECT, FlipCard, PaymentCard, PaymentCardBack, SectionHeader } from '@/components';
import { AnimatedNumber, Icon, IconButton, ListGroup, ListRow, ProgressRing, Screen, Skeleton, SkeletonLine, Tag, TagSkeleton, Text, useTheme } from '@/design-system';
import { WalletScene } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { useProfile } from '@/features/profile/use-profile';
import { amountProps, convertMoney, CURRENCY_NAME, formatMoney, formatNumber, getPlans, getRewards, getTransactions, getWallet, useService } from '@/services';
import { useCurrency } from '@/store';

import { ActionStrip } from './components/ActionStrip';
import { TransactionGroups, TransactionSkeleton } from './components/TransactionGroups';
import { useRefetchOnRefocus } from './use-refocus';

export function WalletScreen() {
  const { spacing, illustration } = useTheme();
  const wallet = useService(getWallet);
  const { user } = useProfile();
  const currency = useCurrency();
  const rewards = useService(() => getRewards(currency), [currency]);
  const txs = useService(getTransactions);
  const plans = useService(() => getPlans(currency), [currency]);
  const plus = plans.data?.find((p) => p.highlight);
  useRefetchOnRefocus(wallet.refetch, txs.refetch, rewards.refetch);

  const refresh = () => {
    wallet.refetch();
    txs.refetch();
    rewards.refetch();
  };

  return (
    <Screen
      header={{
        title: 'Wallet',
        variant: 'large',
        back: false,
        right: <IconButton icon={CreditCard} label="Cards and payment methods" variant="tonal" onPress={() => router.push('/wallet/cards')} />,
      }}
      refreshing={txs.loading && txs.data !== undefined}
      onRefresh={refresh}
      gap="xl"
    >
      <AsyncView
        state={wallet}
        skeleton={
          <View style={{ gap: spacing.sm }} accessibilityLabel="Loading balance" accessibilityRole="progressbar">
            <SkeletonLine variant="subhead" width={120} />
            <SkeletonLine variant="display" width={220} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <TagSkeleton width={190} />
              <SkeletonLine variant="footnote" width={110} />
            </View>
          </View>
        }
      >
        {(w) => (
          <StaggerItem style={{ gap: spacing.sm }}>
            <Text variant="subhead" color="textMuted">
              {`Available balance in ${w.balance.currency}`}
            </Text>
            <AnimatedNumber value={w.balance.amount} {...amountProps(w.balance.currency)} variant="display" />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' }}>
              <Tag label={`${formatMoney(w.cashbackThisMonth, { sign: 'in' })} cashback this month`} tone="success" icon={HandCoins} />
              <Text variant="footnote" color="textMuted">
                {`${CURRENCY_NAME[w.secondaryBalance.currency]} pocket ${formatMoney(w.secondaryBalance)}`}
              </Text>
            </View>
          </StaggerItem>
        )}
      </AsyncView>

      <View style={{ gap: spacing.sm }}>
        {user ? (
          <StaggerItem index={1} preset="zoom">
            <FlipCard
              frontLabel="Courio Wallet card, front. Double tap to flip"
              backLabel="Courio Wallet card, back. Double tap to flip"
              front={<PaymentCard label="Courio Wallet" number="5280 •••• •••• 0917" holder={user.name} expiry="12/29" network="mastercard" />}
              back={<PaymentCardBack cvc="•••" />}
            />
          </StaggerItem>
        ) : (
          <Skeleton aspectRatio={CARD_ASPECT} radius="xl" />
        )}
        <Text variant="footnote" color="textSubtle" align="center">
          Tap the card to flip it
        </Text>
      </View>

      <ActionStrip
        actions={[
          { id: 'topup', label: 'Top up', icon: Plus, onPress: () => router.push('/wallet/topup') },
          { id: 'withdraw', label: 'Withdraw', icon: ArrowDownToLine, onPress: () => router.push('/wallet/withdraw') },
          { id: 'request', label: 'Request', icon: HandCoins, onPress: () => router.push('/wallet/request') },
        ]}
      />

      <StaggerItem index={3}>
        <ListGroup>
          <ListRow
            title={rewards.data ? `${rewards.data.tier.name} member` : 'Rewards'}
            subtitle={rewards.data ? `${formatNumber(rewards.data.points)} points` : 'Loading points'}
            left={
              <ProgressRing value={rewards.data?.progress ?? 0} size={40} strokeWidth={5}>
                <Icon icon={Trophy} size="sm" color="primary" />
              </ProgressRing>
            }
            onPress={() => router.push('/wallet/rewards')}
          />
          <ListRow title="Courio Plus" subtitle={plus ? `Zero service fees from ${formatMoney(convertMoney(plus.monthly, currency))}/mo` : 'Zero service fees'} icon={Crown} onPress={() => router.push('/wallet/plans')} />
          <ListRow title="Payment methods" subtitle="Cards, wallets and bank" icon={WalletCards} onPress={() => router.push('/wallet/methods')} />
        </ListGroup>
      </StaggerItem>

      <View style={{ gap: spacing.md }}>
        <SectionHeader title="Activity" actionLabel="Statements" onAction={() => router.push('/wallet/statements')} />
        <AsyncView
          state={txs}
          skeleton={<TransactionSkeleton />}
          isEmpty={(t) => t.length === 0}
          empty={{
            title: 'No activity yet',
            message: 'Top up your wallet and your payments will show up here.',
            illustration: <WalletScene palette={illustration} width={180} />,
            action: { label: 'Top up wallet', onPress: () => router.push('/wallet/topup') },
          }}
        >
          {(list) => <TransactionGroups transactions={list} />}
        </AsyncView>
      </View>
    </Screen>
  );
}
