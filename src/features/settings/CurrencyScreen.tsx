import { Screen, Text, toast } from '@/design-system';
import { CURRENCIES, CURRENCY_NAME, formatMoney, type Currency } from '@/services';
import { usePreferencesStore } from '@/store';

import { ReasonList } from '../orders/components/ReasonList';

const OPTIONS = CURRENCIES.map((c) => ({ value: c, label: `${CURRENCY_NAME[c]} (${c})`, description: `For example ${formatMoney({ amount: 1250.5, currency: c }, { decimals: true })}` }));

export function CurrencyScreen() {
  const currency = usePreferencesStore((s) => s.currency);
  const setCurrency = usePreferencesStore((s) => s.setCurrency);
  const pick = (next: Currency) => {
    if (next === currency) return;
    setCurrency(next);
    toast.success(`Prices in ${CURRENCY_NAME[next]}`, 'New quotes and plan prices use this currency. Your wallet stays in USD.');
  };
  return (
    <Screen header={{ title: 'Currency', variant: 'large', back: true }} gap="lg">
      <ReasonList title="Show prices in" reasons={OPTIONS} value={currency} onChange={pick} />
      <Text variant="footnote" color="textMuted">
        Past orders keep the currency they were paid in. Courio Wallet balance, top ups and withdrawals stay in US dollars. Conversions use fixed demo rates.
      </Text>
    </Screen>
  );
}
