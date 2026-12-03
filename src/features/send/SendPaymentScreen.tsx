import { router } from 'expo-router';
import { Banknote, Landmark, Lock, Plus, ScanFace, SmartphoneNfc, WalletCards } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';

import { ConfirmAction, useA11y } from '@/accessibility';
import { AsyncView } from '@/components';
import { Button, IconLabel, ListGroup, Radio, Skeleton, SkeletonLine, Text, useTextMetrics, useTheme } from '@/design-system';
import { useSafeAction } from '@/motion';
import { formatMoney, getPaymentOptions, getWallet, type PaymentMethodType, useService } from '@/services';
import { useSendDraftStore } from '@/store';

import { PaymentCardStack, PaymentCardStackSkeleton } from './components/PaymentCardStack';
import { SendStepScreen } from './components/SendStepScreen';
import { useDraftQuote } from './use-draft-quote';

const OTHER_ICON: Partial<Record<PaymentMethodType, typeof Banknote>> = { apple_pay: ScanFace, google_pay: SmartphoneNfc, paywallet: WalletCards, bank: Landmark, cash: Banknote };

const OTHER_HINT: Partial<Record<PaymentMethodType, string>> = {
  apple_pay: 'Confirm with Face ID',
  google_pay: 'Confirm with your screen lock',
  paywallet: 'Opens PayWallet to approve',
  bank: 'Direct debit, 1–2 business days',
  cash: 'Pay the courier at drop-off',
};

// Mirrors the loaded body: card stack, "other ways" radio rows and the add-card button.
function PaymentSkeleton({ others = 5 }: { others?: number }) {
  const { spacing, layout: touch } = useTheme();
  const icon = useTextMetrics('bodyStrong');
  return (
    <View style={{ gap: spacing.xl, paddingBottom: spacing.lg }} accessibilityLabel="Loading payment methods" accessibilityRole="progressbar">
      <PaymentCardStackSkeleton />
      <ListGroup title="Other ways to pay">
        {Array.from({ length: others }, (_, i) => (
          <View key={i} style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.xs }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touch.minTouch }}>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: spacing[icon.gap] }}>
                <Skeleton width={icon.iconSize} height={icon.iconSize} radius="xs" style={{ marginTop: (icon.lineBox - icon.iconSize) / 2 }} />
                <View style={{ flex: 1 }}>
                  <SkeletonLine variant="bodyStrong" width="50%" />
                  <SkeletonLine variant="subhead" width="70%" />
                </View>
              </View>
              <Skeleton circle={22} />
            </View>
          </View>
        ))}
      </ListGroup>
      <Skeleton height={touch.buttonHeight.lg} radius="pill" />
    </View>
  );
}

export function SendPaymentScreen() {
  const { spacing } = useTheme();
  const tapPay = useA11y().tapAlternatives;
  const methods = useService(getPaymentOptions, []);
  const wallet = useService(getWallet, []);
  const selectedId = useSendDraftStore((s) => s.paymentMethodId);
  const setPayment = useSendDraftStore((s) => s.setPaymentMethod);
  const quote = useDraftQuote();
  const runOnce = useSafeAction();

  useEffect(() => {
    const fallback = methods.data?.find((m) => m.isDefault) ?? methods.data?.[0];
    if (fallback && !selectedId) setPayment(fallback.id);
  }, [methods.data, selectedId, setPayment]);

  const confirm = () => runOnce(() => router.replace('/send/finding'), 450);

  return (
    <SendStepScreen
      step={7}
      title="Payment"
      cta="Pay"
      onNext={confirm}
      footer={
        <View style={{ gap: spacing.sm }}>
          <ConfirmAction label={tapPay ? `Pay ${formatMoney(quote.total)}` : `Swipe to pay ${formatMoney(quote.total)}`} confirmedLabel="Payment confirmed" onConfirm={confirm} disabled={!selectedId} />
          <IconLabel icon={Lock} variant="caption" color="textSubtle" justify="center" label="You are only charged once a courier accepts" />
        </View>
      }
    >
      <AsyncView state={methods} skeleton={<PaymentSkeleton />}>
        {(list) => {
          const stack = list.filter((m) => m.type === 'wallet' || m.type === 'card');
          const others = list.filter((m) => !stack.includes(m));
          return (
            <View style={{ gap: spacing.xl, paddingBottom: spacing.lg }}>
              <PaymentCardStack methods={stack} selectedId={selectedId} balance={wallet.data?.balance} onSelect={setPayment} />
              <ListGroup title="Other ways to pay">
                {others.map((m) => {
                  const Glyph = OTHER_ICON[m.type] ?? Banknote;
                  return (
                    <View key={m.id} style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.xs }}>
                      <Radio
                        selected={selectedId === m.id}
                        onPress={() => setPayment(m.id)}
                        accessibilityLabel={m.label}
                        control="trailing"
                        label={
                          <IconLabel
                            icon={Glyph}
                            iconColor="textMuted"
                            variant="bodyStrong"
                            align="start"
                            fill
                            label={
                              <View>
                                <Text variant="bodyStrong">{m.label}</Text>
                                {OTHER_HINT[m.type] ? (
                                  <Text variant="subhead" color="textMuted">
                                    {OTHER_HINT[m.type]}
                                  </Text>
                                ) : null}
                              </View>
                            }
                          />
                        }
                      />
                    </View>
                  );
                })}
              </ListGroup>
              <Button label="Add a card" variant="outline" leftIcon={Plus} onPress={() => router.push('/wallet/add-card')} />
            </View>
          );
        }}
      </AsyncView>
    </SendStepScreen>
  );
}
