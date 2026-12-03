import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AnimatedNumber, Button, Dialog, IconButton, Screen, Stepper, Text, useDisclosure, useTheme } from '@/design-system';
import { amountProps } from '@/services';
import { useSendDraftStore } from '@/store';

import { SEND_STEPS } from '../send-logic';
import { useDemoDraft } from '../use-demo-draft';
import { useDraftQuote } from '../use-draft-quote';

export type SendStepScreenProps = {
  step: number;
  title: string;
  children: ReactNode;
  cta: string;
  onNext: () => void;
  disabled?: boolean;
  loading?: boolean;
  priceCaption?: string;
  footer?: ReactNode;
  overlay?: ReactNode;
  hidePrice?: boolean;
};

export function SendStepScreen({ step, title, children, cta, onNext, disabled, loading, priceCaption, footer, overlay, hidePrice }: SendStepScreenProps) {
  const { spacing } = useTheme();
  const quote = useDraftQuote();
  const reset = useSendDraftStore((s) => s.reset);
  const discard = useDisclosure();
  const routeKnown = useSendDraftStore((s) => !!s.pickup && !!s.drop);
  useDemoDraft(step > 0);

  return (
    <Screen
      header={{ title, subtitle: `Step ${step + 1} of ${SEND_STEPS.length}`, back: true, right: <IconButton icon={X} label="Discard delivery" onPress={discard.open} /> }}
      overlay={
        <>
          {overlay}
          <Dialog
            visible={discard.visible}
            onClose={discard.close}
            tone="danger"
            title="Discard this delivery?"
            message="The addresses and parcel details you entered will be cleared."
            actions={[
              { label: 'Keep editing', tone: 'cancel' },
              {
                label: 'Discard',
                tone: 'danger',
                onPress: () => {
                  reset();
                  router.replace('/home');
                },
              },
            ]}
          />
        </>
      }
      footer={
        footer ?? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
            {hidePrice ? null : (
              <View style={{ flex: 1 }}>
                <Text variant="footnote" color="textMuted" numberOfLines={2}>
                  {routeKnown ? (priceCaption ?? 'Estimated total') : 'Price after drop-off'}
                </Text>
                {routeKnown ? (
                  <AnimatedNumber value={quote.total.amount} from={quote.total.amount} {...amountProps(quote.total.currency)} variant="title2" duration={520} />
                ) : (
                  <Text variant="title2" color="textSubtle" accessibilityLabel="Not priced yet">
                    —
                  </Text>
                )}
              </View>
            )}
            <Button label={cta} onPress={onNext} disabled={disabled} loading={loading} fullWidth={false} style={{ flex: hidePrice ? 1 : 1.3 }} />
          </View>
        )
      }
    >
      <Stepper steps={SEND_STEPS} current={step} />
      {children}
    </Screen>
  );
}
