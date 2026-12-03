import { router } from 'expo-router';
import { BadgePercent, Ban, Camera, CircleCheck, Clock, MessageSquareText, ShieldCheck, TicketPercent, X, Zap } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { sanitizeCoupon } from '@/components';
import { BottomSheet, Button, Card, Chip, HScroll, IconButton, IconLabel, Input, Text, useTheme } from '@/design-system';
import { haptic, useEntering, useExiting } from '@/motion';
import { applyCoupon, formatMoney, getPromos, PROTECTION, ServiceError, useService } from '@/services';
import { useMoney, useSendDraftStore } from '@/store';

import { OptionToggle } from './components/OptionToggle';
import { SendStepScreen } from './components/SendStepScreen';
import { useDraftQuote } from './use-draft-quote';

const POLICY = [
  { icon: ShieldCheck, text: 'Covers loss, theft and damage from pickup until the parcel is handed over.' },
  { icon: Camera, text: 'Report within 48 hours of delivery with a photo of the box and the item.' },
  { icon: Clock, text: 'Approved claims are paid to your Courio Wallet within 48 hours.' },
  { icon: Ban, text: 'Cash, live animals and items packed by the courier are not covered.' },
] as const;

function ProtectionSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { spacing } = useTheme();
  return (
    <BottomSheet visible={visible} onClose={onClose} title="How protection works" accessibilityLabel="How parcel protection works">
      <View style={{ gap: spacing.lg, paddingBottom: spacing.xl }}>
        {POLICY.map((p) => (
          <IconLabel key={p.text} icon={p.icon} iconColor="primary" variant="body" align="start" gap="md" fill label={p.text} />
        ))}
      </View>
    </BottomSheet>
  );
}

export function SendExtrasScreen() {
  const { spacing } = useTheme();
  const entering = useEntering();
  const exiting = useExiting();
  const extras = useSendDraftStore((s) => s.extras);
  const setExtras = useSendDraftStore((s) => s.setExtras);
  const quote = useDraftQuote();
  const promos = useService(() => getPromos(quote.total.currency), [quote.total.currency]);
  const money = useMoney(quote.total.currency);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [applying, setApplying] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const discount = quote.lines.find((l) => l.kind === 'discount');

  const apply = async (value = code) => {
    if (applying) return;
    if (!value.trim()) {
      setError('Enter a promo code');
      return;
    }
    setApplying(true);
    setError(undefined);
    try {
      const res = await applyCoupon(value);
      setExtras({ coupon: res.code });
      setCode('');
      haptic('success');
    } catch (e) {
      setError(e instanceof ServiceError ? e.message : 'Could not check this code. Try again.');
      haptic('error');
    } finally {
      setApplying(false);
    }
  };

  return (
    <SendStepScreen step={5} title="Extras" cta="Review order" onNext={() => router.push('/send/review')}>
      <View style={{ gap: spacing.md }}>
        <OptionToggle
          icon={ShieldCheck}
          title="Parcel protection"
          price={`+${money.format(money.fromUsd(PROTECTION.priceUsd))}`}
          description={`Covers loss or damage up to ${money.format(money.fromUsd(PROTECTION.coverUsd), { decimals: false })}, paid out in 48 hours.`}
          value={extras.insurance}
          onChange={(insurance) => setExtras({ insurance })}
          link={{ label: 'How protection works', onPress: () => setPolicyOpen(true) }}
        />
        <OptionToggle
          icon={Zap}
          title="Priority courier"
          description="Skip the queue: the nearest courier is assigned first."
          value={extras.express}
          onChange={(express) => setExtras({ express })}
        />
      </View>

      <View style={{ gap: spacing.md }}>
        <Text variant="title3">Promo code</Text>
        {extras.coupon ? (
          <Animated.View entering={entering(0, 'zoom')} exiting={exiting}>
            <Card variant="outlined" padding="lg">
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }} accessibilityLiveRegion="polite">
                <IconLabel
                  icon={CircleCheck}
                  iconColor="success"
                  variant="bodyStrong"
                  align="start"
                  gap="md"
                  fill
                  label={
                    <View>
                      <Text variant="bodyStrong">{extras.coupon} applied</Text>
                      <Text variant="footnote" color="success">
                        {discount ? `You save ${formatMoney({ ...discount.amount, amount: Math.abs(discount.amount.amount) })} on this delivery` : 'Discount applied at checkout'}
                      </Text>
                    </View>
                  }
                />
                <IconButton icon={X} label="Remove promo code" onPress={() => setExtras({ coupon: undefined })} />
              </View>
            </Card>
          </Animated.View>
        ) : (
          <Animated.View entering={entering(0, 'fade')} style={{ gap: spacing.md }}>
            <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Input
                  leftIcon={TicketPercent}
                  placeholder="Enter code"
                  value={code}
                  onChangeText={(v) => {
                    setCode(sanitizeCoupon(v));
                    setError(undefined);
                  }}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={20}
                  accessibilityHint="Letters and digits, entered in capitals"
                  returnKeyType="done"
                  onSubmitEditing={() => apply()}
                  error={error}
                  accessibilityLabel="Promo code"
                />
              </View>
              <Button label="Apply" size="lg" variant="secondary" fullWidth={false} loading={applying} onPress={() => apply()} />
            </View>
            {promos.data?.length ? (
              <HScroll>
                {promos.data.map((p) => (
                  <Chip key={p.id} size="sm" icon={BadgePercent} label={`${p.code} · ${p.discountLabel}`} onPress={() => apply(p.code)} disabled={applying} />
                ))}
              </HScroll>
            ) : null}
          </Animated.View>
        )}
      </View>

      <Input
        label="Pickup instructions"
        leftIcon={MessageSquareText}
        placeholder="e.g. front desk, 3rd floor"
        multiline
        maxLength={200}
        value={extras.notes}
        onChangeText={(notes) => setExtras({ notes })}
        autoCapitalize="sentences"
        counter
      />
      <ProtectionSheet visible={policyOpen} onClose={() => setPolicyOpen(false)} />
    </SendStepScreen>
  );
}
