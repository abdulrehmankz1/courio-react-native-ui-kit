import { CreditCard, Receipt } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncView } from '@/components';
import { AnimatedNumber, BottomSheet, Button, Card, Dialog, Divider, ListGroup, ListRow, ListRowSkeleton, Screen, SegmentedControl, Skeleton, SkeletonLine, Tag, Text, toast, useDisclosure, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { useCurrency } from '@/store';
import { amountProps, delay, formatDate, formatMoney, getInvoices, roundTo, useService, type Invoice } from '@/services';

import { InvoiceShareButton } from './components/InvoiceShareButton';
import { InvoiceStatusTag } from './components/StatusTags';

type Filter = 'all' | 'open' | 'paid';

// Mirrors the loaded list: outstanding card, filter control and the invoice group.
function InvoicesSkeleton() {
  const { spacing, layout } = useTheme();
  return (
    <>
      <Card variant="peach" padding="xl" radius="xl">
        <View style={{ gap: spacing.sm }}>
          <SkeletonLine variant="subhead" width="35%" />
          <SkeletonLine variant="display" width="60%" />
          <SkeletonLine variant="footnote" width="45%" />
        </View>
      </Card>
      <Skeleton height={layout.minTouch + 4} radius="pill" />
      <ListGroup>
        {[0, 1, 2, 3].map((i) => (
          <ListRowSkeleton key={i} value />
        ))}
      </ListGroup>
    </>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.md }}>
      <Text variant="callout" color="textMuted">
        {label}
      </Text>
      <Text variant="callout" weight="bold">
        {value}
      </Text>
    </View>
  );
}

export function InvoicesScreen() {
  const { spacing } = useTheme();
  const invoices = useService(getInvoices);
  const fallbackCurrency = useCurrency();
  const detail = useDisclosure();
  const confirmPay = useDisclosure();
  const [filter, setFilter] = useState<Filter>('all');
  const [active, setActive] = useState<Invoice>();
  const [paying, setPaying] = useState(false);
  const list = invoices.data ?? [];
  const outstanding = list.filter((i) => i.status !== 'paid');
  const overdue = list.filter((i) => i.status === 'overdue').length;
  const currency = list[0]?.amount.currency ?? fallbackCurrency;
  const total = roundTo(outstanding.reduce((sum, i) => sum + i.amount.amount, 0), currency);

  const pay = async (inv: Invoice) => {
    setPaying(true);
    await delay(900);
    setPaying(false);
    invoices.setData((prev) => (prev ?? []).map((i) => (i.id === inv.id ? { ...i, status: 'paid' } : i)));
    setActive({ ...inv, status: 'paid' });
    toast.success('Invoice paid', inv.number);
  };

  return (
    <Screen
      header={{ title: 'Invoices', variant: 'large' }}
      gap="xl"
      refreshing={invoices.loading && invoices.data !== undefined}
      onRefresh={invoices.refetch}
      overlay={
        <Dialog
          visible={confirmPay.visible}
          onClose={confirmPay.close}
          icon={CreditCard}
          title={active ? `Pay ${formatMoney(active.amount)}?` : 'Pay invoice?'}
          message={active ? `${active.number} is charged to the company card on file. A receipt is emailed to your billing contact.` : undefined}
          actions={[
            { label: 'Cancel', tone: 'cancel' },
            { label: 'Pay now', tone: 'primary', onPress: () => { if (active) void pay(active); } },
          ]}
        />
      }
    >
      <AsyncView state={invoices} skeleton={<InvoicesSkeleton />} isEmpty={(l) => l.length === 0} empty={{ title: 'No invoices yet', message: 'Your first invoice is issued after your first month of shipments.' }}>
        {() => {
          const shown = list.filter((i) => (filter === 'all' ? true : filter === 'paid' ? i.status === 'paid' : i.status !== 'paid'));
          return (
            <>
              <StaggerItem>
                <Card variant={outstanding.length ? 'peach' : 'filled'} padding="xl" radius="xl">
                  <View style={{ gap: spacing.sm }}>
                    <Text variant="subhead" color="textMuted">
                      Outstanding
                    </Text>
                    <AnimatedNumber value={total} {...amountProps(currency)} variant="display" />
                    <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center', flexWrap: 'wrap' }}>
                      {overdue ? <Tag label={`${overdue} overdue`} tone="danger" /> : null}
                      <Text variant="footnote" color="textMuted">
                        {outstanding.length ? `${outstanding.length} ${outstanding.length === 1 ? 'invoice' : 'invoices'} to pay` : 'You are all paid up'}
                      </Text>
                    </View>
                  </View>
                </Card>
              </StaggerItem>
              <SegmentedControl
                accessibilityLabel="Filter invoices"
                options={[
                  { value: 'all', label: 'All', count: list.length },
                  { value: 'open', label: 'Open', count: outstanding.length },
                  { value: 'paid', label: 'Paid', count: list.length - outstanding.length },
                ]}
                value={filter}
                onChange={setFilter}
              />
              {shown.length ? (
                <ListGroup>
                  {shown.map((inv) => (
                    <ListRow
                      key={inv.id}
                      title={inv.period}
                      subtitle={`${inv.shipments} shipments`}
                      icon={Receipt}
                      chevron={false}
                      right={
                        <View style={{ alignItems: 'flex-end', gap: spacing.xs }}>
                          <Text variant="bodyStrong" tabular>
                            {formatMoney(inv.amount)}
                          </Text>
                          <InvoiceStatusTag status={inv.status} />
                        </View>
                      }
                      onPress={() => {
                        setActive(inv);
                        detail.open();
                      }}
                    />
                  ))}
                </ListGroup>
              ) : (
                <Text variant="body" color="textMuted" align="center" style={{ paddingVertical: spacing.xxl }}>
                  Nothing here.
                </Text>
              )}
            </>
          );
        }}
      </AsyncView>
      <BottomSheet visible={detail.visible} onClose={detail.close} title={active?.number} snapPoints={[520]}>
        {active ? (
          <View style={{ gap: spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text variant="title1" tabular>
                {formatMoney(active.amount)}
              </Text>
              <InvoiceStatusTag status={active.status} />
            </View>
            <View>
              <Line label="Period" value={active.period} />
              <Divider />
              <Line label="Issued" value={formatDate(active.issuedAt, { year: true })} />
              <Divider />
              <Line label="Due" value={formatDate(active.dueAt, { year: true })} />
              <Divider />
              <Line label="Shipments" value={String(active.shipments)} />
            </View>
            <View style={{ gap: spacing.sm }}>
              {active.status !== 'paid' ? <Button label={`Pay ${formatMoney(active.amount)}`} loading={paying} onPress={confirmPay.open} /> : null}
              <InvoiceShareButton invoice={active} variant={active.status === 'paid' ? 'primary' : 'secondary'} />
            </View>
          </View>
        ) : null}
      </BottomSheet>
    </Screen>
  );
}
