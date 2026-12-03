import { router } from 'expo-router';
import { useState } from 'react';

import { MethodPicker, MethodPickerSkeleton } from './components/MethodPicker';
import { AmountEntry } from './components/AmountEntry';
import { AsyncView } from '@/components';
import { Button, Screen, toast } from '@/design-system';
import { formatMoney, getPaymentOptions, getWallet, topUpWallet, useService } from '@/services';
import { useCurrency } from '@/store';

import { makeReference } from './success';
import { useAmountEntry } from './use-amount-entry';

const QUICK = [25, 50, 100, 200] as const;
const FUNDING = ['card', 'apple_pay', 'google_pay', 'paywallet', 'bank'];

export function TopUpScreen() {
  const methods = useService(getPaymentOptions);
  const wallet = useService(getWallet);
  const fallbackCurrency = useCurrency();
  const currency = wallet.data?.balance.currency ?? fallbackCurrency;
  const entry = useAmountEntry({ min: 5, max: 5000, initial: '50', currency });
  const [methodId, setMethodId] = useState<string>();
  const [paying, setPaying] = useState(false);
  const funding = (methods.data ?? []).filter((m) => FUNDING.includes(m.type));
  const method = funding.find((m) => m.id === methodId) ?? funding[0];

  const submit = async () => {
    if (!method) return;
    setPaying(true);
    const ref = makeReference('CRT');
    try {
      await topUpWallet(entry.value, method.id, ref);
    } catch (e) {
      setPaying(false);
      toast.error('Couldn’t top up', e instanceof Error ? e.message : undefined);
      return;
    }
    setPaying(false);
    router.replace({ pathname: '/wallet/success', params: { kind: 'topup', amount: String(entry.value), currency, detail: method.label, ref } });
  };

  return (
    <Screen
      header={{ title: 'Top up wallet' }}
      gap="xl"
      footer={
        <Button
          label={entry.valid ? `Add ${formatMoney({ amount: entry.value, currency })}` : 'Enter an amount'}
          onPress={submit}
          disabled={!entry.valid || !method}
          loading={paying}
        />
      }
    >
      <AmountEntry entry={entry} currency={currency} quick={QUICK} helper={wallet.data ? `New balance ${formatMoney({ amount: wallet.data.balance.amount + entry.value, currency })} · no fees` : 'Instant. No fees on top ups.'} />
      <AsyncView state={methods} skeleton={<MethodPickerSkeleton />}>
        {() =>
          method ? (
            <MethodPicker methods={funding} selectedId={method.id} onChange={setMethodId} title="Pay with" />
          ) : (
            <Button label="Add a payment method" variant="outline" onPress={() => router.push('/wallet/add-card')} />
          )
        }
      </AsyncView>
    </Screen>
  );
}

