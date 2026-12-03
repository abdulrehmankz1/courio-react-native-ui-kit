import { router } from 'expo-router';
import { useState } from 'react';

import { AsyncView } from '@/components';
import { Button, Screen, toast } from '@/design-system';
import { formatMoney, getPaymentMethods, getWallet, useService, withdrawFromWallet } from '@/services';
import { useCurrency } from '@/store';

import { AmountEntry } from './components/AmountEntry';
import { MethodPicker, MethodPickerSkeleton } from './components/MethodPicker';
import { makeReference } from './success';
import { useAmountEntry } from './use-amount-entry';

export function WithdrawScreen() {
  const methods = useService(getPaymentMethods);
  const wallet = useService(getWallet);
  const fallbackCurrency = useCurrency();
  const currency = wallet.data?.balance.currency ?? fallbackCurrency;
  const balance = wallet.data?.balance.amount ?? 0;
  const entry = useAmountEntry({ min: 10, max: Math.max(10, Math.floor(balance * 100) / 100), currency });
  const [methodId, setMethodId] = useState<string>();
  const [sending, setSending] = useState(false);
  const targets = (methods.data ?? []).filter((m) => m.type === 'bank' || m.type === 'card');
  const target = targets.find((m) => m.id === methodId) ?? targets.find((m) => m.type === 'bank') ?? targets[0];

  const submit = async () => {
    if (!target) return;
    setSending(true);
    const ref = makeReference('CRW');
    try {
      await withdrawFromWallet(entry.value, target.id, ref);
    } catch (e) {
      setSending(false);
      toast.error('Couldn’t withdraw', e instanceof Error ? e.message : undefined);
      return;
    }
    setSending(false);
    router.replace({ pathname: '/wallet/success', params: { kind: 'withdraw', amount: String(entry.value), currency, detail: target.label, ref } });
  };

  return (
    <Screen
      header={{ title: 'Withdraw' }}
      gap="xl"
      footer={<Button label={entry.valid ? `Withdraw ${formatMoney({ amount: entry.value, currency })}` : 'Enter an amount'} onPress={submit} disabled={!entry.valid || !target} loading={sending} />}
    >
      <AmountEntry
        entry={entry}
        currency={currency}
        maxLabel="The most you can withdraw is"
        helper={wallet.data ? `Available ${formatMoney(wallet.data.balance)} · Free, 1 to 2 business days` : 'Checking your balance'}
        extraChip={wallet.data ? { label: 'Withdraw all', onPress: () => entry.set(Math.floor(balance * 100) / 100) } : undefined}
      />
      <AsyncView state={methods} skeleton={<MethodPickerSkeleton />}>
        {() =>
          target ? (
            <MethodPicker methods={targets} selectedId={target.id} onChange={setMethodId} title="Send to" />
          ) : (
            <Button label="Link a bank account" variant="outline" onPress={() => router.push('/wallet/methods')} />
          )
        }
      </AsyncView>
    </Screen>
  );
}
