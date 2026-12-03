import { Download } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncView, SectionHeader, ShareCapture, ShareCard, useShareAsImage, useShareCardRef } from '@/components';
import { ActionSheet, AnimatedNumber, Button, Card, Chip, HScroll, Screen, SkeletonLine, Text, toast, useDisclosure, useTheme } from '@/design-system';
import { amountProps, delay, formatMoney, getTransactions, useService } from '@/services';
import { useCurrency } from '@/store';

import { TransactionGroups, TransactionSkeleton } from './components/TransactionGroups';
import { buildPeriods, fileName, inPeriod, periodRange, summarize } from './statements';

const PERIODS = buildPeriods();

export function StatementsScreen() {
  const { spacing } = useTheme();
  const txs = useService(getTransactions);
  const currency = useCurrency();
  const [periodId, setPeriodId] = useState(PERIODS[0].id);
  const [exporting, setExporting] = useState(false);
  const sheet = useDisclosure();
  const period = PERIODS.find((p) => p.id === periodId) ?? PERIODS[0];
  const card = useShareCardRef();
  const summary = summarize((txs.data ?? []).filter((t) => inPeriod(t, period)), currency);
  const image = useShareAsImage(card, {
    title: `Statement ${period.label}`,
    text: `Courio statement ${period.label} (${periodRange(period)}): in ${formatMoney({ amount: summary.moneyIn, currency })}, out ${formatMoney({ amount: summary.moneyOut, currency })}, ${summary.count} transactions`,
    fileName: fileName(period, 'png'),
  });

  const exportAs = async (format: 'pdf' | 'csv') => {
    setExporting(true);
    await delay(900);
    setExporting(false);
    toast.success('Statement exported', fileName(period, format));
  };

  return (
    <Screen
      header={{ title: 'Statements', variant: 'large' }}
      gap="xl"
      footer={<Button label={`Export ${period.label}`} leftIcon={Download} loading={exporting} disabled={!txs.data} onPress={sheet.open} />}
    >
      <HScroll>
        <View style={{ width: spacing.xl - spacing.sm }} />
        {PERIODS.map((p) => (
          <Chip key={p.id} label={p.label} selected={p.id === period.id} onPress={() => setPeriodId(p.id)} />
        ))}
        <View style={{ width: spacing.xl - spacing.sm }} />
      </HScroll>
      <AsyncView state={txs} skeleton={
          <>
            <Card variant="peach" padding="xl" radius="xl">
              <View style={{ gap: spacing.md }}>
                <SkeletonLine variant="footnote" width="80%" />
                <View style={{ flexDirection: 'row', gap: spacing.xl }}>
                  {[0, 1].map((i) => (
                    <View key={i} style={{ flex: 1, gap: 2 }}>
                      <SkeletonLine variant="subhead" width="60%" />
                      <SkeletonLine variant="title2" width="80%" />
                    </View>
                  ))}
                </View>
                <SkeletonLine variant="footnote" width="55%" />
              </View>
            </Card>
            <View style={{ gap: spacing.md }}>
              <SectionHeader title="Transactions" />
              <TransactionSkeleton />
            </View>
          </>
        }>
        {(all) => {
          const rows = all.filter((t) => inPeriod(t, period));
          const s = summarize(rows, currency);
          return (
            <>
              <Card variant="peach" padding="xl" radius="xl">
                <View style={{ gap: spacing.md }}>
                  <Text variant="footnote" color="textMuted">
                    {`${periodRange(period)} · totals in ${currency}, charges as billed`}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: spacing.xl }}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text variant="subhead" color="textMuted">
                        Money in
                      </Text>
                      <AnimatedNumber value={s.moneyIn} {...amountProps(currency)} variant="title2" color="success" />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text variant="subhead" color="textMuted">
                        Money out
                      </Text>
                      <AnimatedNumber value={s.moneyOut} {...amountProps(currency)} variant="title2" />
                    </View>
                  </View>
                  <Text variant="footnote" color="textMuted">
                    {s.count} transactions · net {formatMoney({ amount: s.net, currency }, { sign: s.net < 0 ? 'out' : 'in' })}
                  </Text>
                </View>
              </Card>
              <View style={{ gap: spacing.md }}>
                <SectionHeader title="Transactions" />
                {rows.length ? (
                  <TransactionGroups transactions={rows} />
                ) : (
                  <Text variant="body" color="textMuted" align="center" style={{ paddingVertical: spacing.xxl }}>
                    No activity in {period.label}.
                  </Text>
                )}
              </View>
            </>
          );
        }}
      </AsyncView>
      <ActionSheet
        visible={sheet.visible}
        onClose={sheet.close}
        title={`Export ${period.label}`}
        message="Choose a file format"
        options={[
          { label: 'Share as image', onPress: image.share },
          { label: 'PDF statement', onPress: () => exportAs('pdf') },
          { label: 'CSV spreadsheet', onPress: () => exportAs('csv') },
        ]}
      />
      <ShareCapture ref={card}>
        <ShareCard
          eyebrow="Wallet statement"
          title={period.label}
          subtitle={periodRange(period)}
          lines={[
            { label: 'Money in', value: formatMoney({ amount: summary.moneyIn, currency }), tone: 'success' },
            { label: 'Money out', value: formatMoney({ amount: summary.moneyOut, currency }) },
            { label: `Net · ${summary.count} transactions`, value: formatMoney({ amount: summary.net, currency }, { sign: summary.net < 0 ? 'out' : 'in' }), strong: true },
          ]}
        />
      </ShareCapture>
    </Screen>
  );
}
