import { router, useLocalSearchParams } from 'expo-router';
import { Download, Flag, Package } from 'lucide-react-native';
import { View } from 'react-native';

import { AsyncView, copyShareText, MethodMark, ShareCapture, ShareCard, useShareAsImage, useShareCardRef } from '@/components';
import { Button, ButtonSkeleton, Divider, ListGroup, ListRow, ListRowSkeleton, Screen, SkeletonLine, Tag, TagSkeleton, Text, useTheme, IconLabel } from '@/design-system';
import { StaggerItem } from '@/motion';
import { formatDate, formatMoney, getPaymentMethods, getTransaction, useService, type Transaction } from '@/services';

const STATUS_TONE = { completed: 'success', pending: 'warning', failed: 'danger' } as const;
const STATUS_LABEL = { completed: 'Completed', pending: 'Pending', failed: 'Failed' } as const;
const KIND_LABEL: Record<Transaction['kind'], string> = {
  topup: 'Top up',
  payment: 'Delivery payment',
  refund: 'Refund',
  withdrawal: 'Withdrawal',
  tip: 'Courier tip',
  cashback: 'Cashback',
  transfer: 'Transfer',
};

function Hero({ tx }: { tx: Transaction }) {
  const { spacing } = useTheme();
  const incoming = tx.direction === 'in';
  return (
    <StaggerItem style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg }}>
      <Text variant="subhead" color="textMuted">
        {tx.title}
      </Text>
      <Text variant="display" color={incoming ? 'success' : tx.status === 'failed' ? 'textSubtle' : 'text'} tabular accessibilityLabel={formatMoney(tx.amount, { sign: tx.direction })}>
        {formatMoney(tx.amount, { sign: tx.direction })}
      </Text>
      <View style={{ alignSelf: 'center' }}>
        <Tag label={STATUS_LABEL[tx.status]} tone={STATUS_TONE[tx.status]} />
      </View>
      <Text variant="footnote" color="textSubtle">
        {formatDate(tx.at, { weekday: true, year: true, time: true })}
      </Text>
    </StaggerItem>
  );
}

function ReceiptShareButton({ tx, method }: { tx: Transaction; method?: string }) {
  const card = useShareCardRef();
  const amount = formatMoney(tx.amount, { sign: tx.direction });
  const { share, sharing } = useShareAsImage(card, {
    title: 'Share receipt',
    text: `Courio ${KIND_LABEL[tx.kind].toLowerCase()} ${amount} · ${formatDate(tx.at, { year: true, time: true })} · ref ${tx.reference}`,
    fileName: `courio-${tx.reference}.png`,
  });
  return (
    <>
      <Button label="Share receipt image" leftIcon={Download} variant="secondary" loading={sharing} onPress={share} />
      <ShareCapture ref={card}>
        <ShareCard
          eyebrow={KIND_LABEL[tx.kind]}
          title={amount}
          subtitle={`${tx.title} · ${tx.subtitle}`}
          status={{ label: STATUS_LABEL[tx.status], tone: STATUS_TONE[tx.status] }}
          meta={[
            { label: 'Date', value: formatDate(tx.at, { year: true, time: true }) },
            { label: 'Paid with', value: method ?? 'Wallet balance' },
          ]}
          code={tx.reference}
          codeCaption="Payment reference"
        />
      </ShareCapture>
    </>
  );
}

export function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { spacing } = useTheme();
  const tx = useService(() => getTransaction(id), [id]);
  const methods = useService(getPaymentMethods);

  return (
    <Screen header={{ title: 'Transaction' }} gap="xl">
      <AsyncView
        state={tx}
        skeleton={
          <>
            <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg }} accessibilityLabel="Loading transaction" accessibilityRole="progressbar">
              <SkeletonLine variant="subhead" width={140} align="center" />
              <SkeletonLine variant="display" width={200} align="center" />
              <TagSkeleton width={90} />
              <SkeletonLine variant="footnote" width={190} align="center" />
            </View>
            <ListGroup title="Details">
              <ListRowSkeleton icon={false} subtitle={false} value />
              <ListRowSkeleton icon={false} subtitle={false} value />
              <ListRowSkeleton />
              <ListRowSkeleton icon={false} subtitle={false} value />
            </ListGroup>
            <View style={{ gap: spacing.sm }}>
              <ButtonSkeleton />
              <ButtonSkeleton />
            </View>
          </>
        }
      >
        {(t) => {
          const method = methods.data?.find((m) => m.id === t.methodId);
          return (
            <>
              <Hero tx={t} />
              <StaggerItem index={2}>
                <ListGroup title="Details">
                  <ListRow title="Type" value={KIND_LABEL[t.kind]} />
                  <ListRow title="Note" value={t.subtitle} />
                  {method ? <ListRow title="Paid with" subtitle={method.label} left={<MethodMark method={method} size={36} />} /> : <ListRow title="Paid with" value="Wallet balance" />}
                  <ListRow title="Reference" value={t.reference} onPress={() => copyShareText(t.reference, 'Reference copied')} chevron={false} accessibilityHint="Copies the reference" />
                  {t.orderId ? <ListRow title="Delivery" subtitle="View order" icon={Package} onPress={() => router.push({ pathname: '/orders/[id]', params: { id: t.orderId as string } })} /> : null}
                </ListGroup>
              </StaggerItem>
              <StaggerItem index={3} style={{ gap: spacing.sm }}>
                <ReceiptShareButton tx={t} method={method?.label} />
                {t.orderId ? (
                  <Button label="Report a problem" leftIcon={Flag} variant="ghost" onPress={() => router.push({ pathname: '/report/[id]', params: { id: t.orderId as string } })} />
                ) : (
                  <Button label="Contact support" variant="ghost" onPress={() => router.push('/help')} />
                )}
              </StaggerItem>
              {t.status === 'failed' ? (
                <View>
                  <Divider />
                  <IconLabel icon={Flag} iconColor="danger" label="This payment did not go through and no money left your account." variant="footnote" color="textMuted" align="start" fill style={{ paddingTop: spacing.md }} />
                </View>
              ) : null}
            </>
          );
        }}
      </AsyncView>
    </Screen>
  );
}
