import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useRef } from 'react';
import { View, type HostInstance } from 'react-native';

import { useScreenHeadingFocus } from '@/accessibility';
import { SuccessBadge } from '@/components';
import { Button, Divider, Screen, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { formatDate, formatMoney, getWallet, useService } from '@/services';

import { firstChargeDate, parseSuccessParams, successCopy, type SuccessParams, type ValidSuccess } from './success';

function Detail({ label, value }: { label: string; value: string }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.lg, paddingVertical: spacing.md }}>
      <Text variant="callout" color="textMuted">
        {label}
      </Text>
      <Text variant="callout" weight="bold" align="right" style={{ flexShrink: 1 }}>
        {value}
      </Text>
    </View>
  );
}

export function SuccessScreen() {
  const params = useLocalSearchParams<SuccessParams>();
  const parsed = parseSuccessParams(params);
  return parsed ? <Receipt {...parsed} trial={params.trial} /> : <Redirect href="/wallet" />;
}

function Receipt({ kind, money, detail, reference, trialDays, trial }: ValidSuccess & { trial?: string }) {
  const { colors, spacing, radius } = useTheme();
  const wallet = useService(getWallet);
  const copy = successCopy(kind, trial);
  // The wallet API has already applied the change, so this is the live balance.
  const balance = wallet.data && (kind === 'topup' || kind === 'withdraw') ? wallet.data.balance : undefined;
  const heading = useRef<HostInstance>(null);
  useScreenHeadingFocus(heading);
  const done = () => (kind === 'plan' ? router.replace('/home') : router.replace('/wallet'));

  return (
    <Screen
      header={false}
      scroll
      contentStyle={{ flexGrow: 1, justifyContent: 'center' }}
      gap="xxl"
      footer={
        <>
          <Button label={copy.primary} onPress={done} />
          {kind === 'topup' || kind === 'card' ? <Button label="Send a parcel" variant="ghost" onPress={() => router.replace('/send')} /> : null}
        </>
      }
    >
      <View style={{ alignItems: 'center', gap: spacing.xl }}>
        <SuccessBadge />
        <StaggerItem index={2} style={{ alignItems: 'center', gap: spacing.sm }}>
          <Text ref={heading} variant="largeTitle" align="center">
            {copy.title}
          </Text>
          <Text variant="body" color="textMuted" align="center" style={{ maxWidth: 300 }}>
            {copy.message}
          </Text>
        </StaggerItem>
      </View>
      <StaggerItem index={4}>
        <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: spacing.lg, borderWidth: 1, borderColor: colors.line }}>
          {money && trialDays ? (
            <>
              <Detail label="Due today" value={formatMoney({ ...money, amount: 0 })} />
              <Divider />
              <Detail label={`From ${formatDate(firstChargeDate(trialDays).toISOString(), { year: true })}`} value={formatMoney(money)} />
            </>
          ) : money ? (
            <Detail label="Amount" value={formatMoney(money)} />
          ) : null}
          {detail ? (
            <>
              {money ? <Divider /> : null}
              <Detail label={copy.detailLabel} value={detail} />
            </>
          ) : null}
          {balance ? (
            <>
              <Divider />
              <Detail label="New balance" value={formatMoney(balance)} />
            </>
          ) : null}
          {reference ? (
            <>
              <Divider />
              <Detail label="Reference" value={reference} />
            </>
          ) : null}
        </View>
      </StaggerItem>
    </Screen>
  );
}
