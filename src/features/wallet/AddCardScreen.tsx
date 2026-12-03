import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { View } from 'react-native';

import { CardNetworkMark, cardNumberMaxLength, FlipCard, PaymentCard, PaymentCardBack, sanitizeCvc, TextField, useFieldChain } from '@/components';
import { Button, Row, Screen, toast, useTheme, IconLabel } from '@/design-system';
import { addCard } from '@/services';

import { cardSchema, cvcLength, detectNetwork, formatCardNumber, formatExpiry, previewCardNumber, type CardFormValues } from './card-utils';
import { makeReference } from './success';

export function AddCardScreen() {
  const { colors, spacing } = useTheme();
  const [flipped, setFlipped] = useState(false);
  const { control, handleSubmit, setFocus, formState } = useForm<CardFormValues>({
    resolver: zodResolver(cardSchema),
    mode: 'onTouched',
    defaultValues: { number: '', holder: '', expiry: '', cvc: '' },
  });
  const values = useWatch({ control });
  const network = detectNetwork(values.number ?? '');
  const cvcDigits = cvcLength(network);

  const submit = handleSubmit(async (card) => {
    const last4 = card.number.replace(/\D/g, '').slice(-4);
    const brand = detectNetwork(card.number);
    try {
      await addCard({ last4, brand: brand === 'unknown' ? 'visa' : brand, holder: card.holder, expiry: card.expiry });
    } catch (e) {
      toast.error('Couldn’t save the card', e instanceof Error ? e.message : undefined);
      return;
    }
    router.replace({ pathname: '/wallet/success', params: { kind: 'card', detail: `${card.holder.trim()} · •••• ${last4}`, ref: makeReference('CRC') } });
  });
  const chain = useFieldChain(setFocus, ['number', 'holder', 'expiry', 'cvc'], () => {
    if (!formState.isSubmitting) void submit();
  });

  return (
    <Screen
      header={{ title: 'Add a card' }}
      gap="xl"
      footer={<Button label="Save card" onPress={() => submit()} loading={formState.isSubmitting} />}
    >
      <FlipCard
        flipped={flipped}
        onFlippedChange={setFlipped}
        front={<PaymentCard number={previewCardNumber(values.number ?? '')} holder={(values.holder ?? '').trim() || 'Your name'} expiry={values.expiry || 'MM/YY'} network={network} tone="ink" />}
        back={<PaymentCardBack tone="ink" cvc={values.cvc ? values.cvc.padEnd(cvcDigits, '•') : '•'.repeat(cvcDigits)} />}
      />
      <View style={{ gap: spacing.lg }}>
        <TextField
          control={control}
          name="number"
          label="Card number"
          placeholder={network === 'amex' ? '3782 822463 10005' : '1234 5678 9012 3456'}
          keyboardType="number-pad"
          inputMode="numeric"
          autoComplete="cc-number"
          textContentType="creditCardNumber"
          autoCorrect={false}
          maxLength={cardNumberMaxLength(network)}
          accessibilityHint="Digits only, spaces are added for you"
          format={formatCardNumber}
          {...chain('number')}
          onFocus={() => setFlipped(false)}
          right={<CardNetworkMark network={network} tint={colors.textMuted} size={32} />}
        />
        <TextField control={control} name="holder" label="Name on card" placeholder="As shown on the card" autoCapitalize="words" autoCorrect={false} autoComplete="cc-name" textContentType="name" maxLength={40} onFocus={() => setFlipped(false)} {...chain('holder')} />
        <Row gap="md" align="flex-start">
          <View style={{ flex: 1 }}>
            <TextField
              control={control}
              name="expiry"
              label="Expiry"
              placeholder="MM/YY"
              keyboardType="number-pad"
              inputMode="numeric"
              autoComplete="cc-exp"
              maxLength={5}
              accessibilityHint="Month and year, the slash is added for you"
              format={formatExpiry}
              onFocus={() => setFlipped(false)}
              {...chain('expiry')}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextField
              control={control}
              name="cvc"
              label="Security code"
              placeholder={'•'.repeat(cvcDigits)}
              keyboardType="number-pad"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={cvcDigits}
              accessibilityHint={`${cvcDigits} digits on the ${network === 'amex' ? 'front' : 'back'} of the card`}
              format={(t) => sanitizeCvc(t, network)}
              {...chain('cvc')}
              onFocus={() => setFlipped(true)}
              onBlur={() => setFlipped(false)}
            />
          </View>
        </Row>
      </View>
      <IconLabel icon={Lock} label="Your card details are encrypted. In this demo kit nothing is sent anywhere." variant="footnote" color="textMuted" align="start" fill />
    </Screen>
  );
}
