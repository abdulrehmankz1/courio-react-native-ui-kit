import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { amountError, AsyncView, formatAmountInput, SectionHeader, useFocusChain } from '@/components';
import { AnimatedNumber, Avatar, Button, Input, ListGroup, ListRow, Screen, SegmentedControl, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { CURRENCY_NAME, delay, getContacts, useService } from '@/services';
import { useMoney } from '@/store';

import { PersonChip, PersonChipsSkeleton } from './components/PersonChip';
import { makeReference } from './success';
import { sanitizeAmount, splitAmount } from './split';

type Mode = 'request' | 'split';

const MAX_REQUEST = 10000;

export function RequestScreen() {
  const { spacing } = useTheme();
  const contacts = useService(getContacts);
  const money = useMoney();
  const [mode, setMode] = useState<Mode>('split');
  const [picked, setPicked] = useState<string[]>([]);
  const [amountText, setAmountText] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [amountTouched, setAmountTouched] = useState(false);
  const fields = useFocusChain(['amount', 'note'] as const);

  const total = Number(amountText) || 0;
  const chosen = (contacts.data ?? []).filter((c) => picked.includes(c.id));
  const shares = mode === 'split' ? splitAmount(total, chosen.length + 1) : chosen.map(() => total);
  const amountIssue = amountError(amountText, { max: MAX_REQUEST, format: (n) => money.format(n, { decimals: false }) });
  const ready = !amountIssue && chosen.length > 0;
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = async () => {
    if (sending) return;
    setSending(true);
    await delay(800);
    setSending(false);
    router.replace({
      pathname: '/wallet/success',
      params: {
        kind: 'request',
        amount: String(mode === 'split' ? total - shares[0] : total * chosen.length),
        currency: money.currency,
        detail: chosen.map((c) => c.name.split(' ')[0]).join(', '),
        ref: makeReference('CRQ'),
      },
    });
  };

  return (
    <Screen
      header={{ title: 'Request money' }}
      gap="xl"
      footer={
        <Button
          label={ready ? `${mode === 'split' ? 'Split with' : 'Request from'} ${chosen.length} ${chosen.length === 1 ? 'person' : 'people'}` : 'Choose people and an amount'}
          onPress={submit}
          disabled={!ready}
          loading={sending}
        />
      }
    >
      <SegmentedControl
        accessibilityLabel="Request type"
        options={[
          { value: 'split', label: 'Split a cost' },
          { value: 'request', label: 'Request' },
        ]}
        value={mode}
        onChange={setMode}
      />
      <View style={{ gap: spacing.md }}>
        <SectionHeader title="Who" subtitle={mode === 'split' ? 'Pick everyone sharing the cost' : 'Pick who owes you'} />
        <AsyncView state={contacts} skeleton={<PersonChipsSkeleton />} isEmpty={(c) => c.length === 0} empty={{ title: 'No contacts yet', message: 'Add people to your address book to request money from them.', action: { label: 'Open contacts', onPress: () => router.push('/contacts') } }}>
          {(list) => (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {list.slice(0, 8).map((c) => (
                <PersonChip key={c.id} name={c.name} selected={picked.includes(c.id)} onPress={() => toggle(c.id)} />
              ))}
            </View>
          )}
        </AsyncView>
      </View>
      <Input
        ref={fields.ref('amount')}
        label={mode === 'split' ? 'Total cost' : 'Amount each'}
        placeholder="0.00"
        keyboardType="decimal-pad"
        inputMode="decimal"
        value={amountText}
        onChangeText={(t) => setAmountText(sanitizeAmount(t, { decimals: money.digits, maxIntegerDigits: 5 }))}
        onBlur={() => {
          setAmountTouched(true);
          setAmountText((t) => formatAmountInput(t, money.digits));
        }}
        error={amountTouched ? amountIssue : undefined}
        helper={`${CURRENCY_NAME[money.currency]} (${money.currency})`}
        accessibilityHint="Up to two decimal places"
        {...fields.chain('amount')}
      />
      <Input ref={fields.ref('note')} label="What is it for?" placeholder="Movers deposit, shared parcel" value={note} onChangeText={setNote} maxLength={60} autoCapitalize="sentences" counter {...fields.chain('note')} />
      {ready ? (
        <StaggerItem style={{ gap: spacing.md }}>
          <SectionHeader title="Breakdown" subtitle={mode === 'split' ? `${money.format(total)} across ${chosen.length + 1} people` : `${money.format(total * chosen.length)} in total`} />
          <ListGroup>
            {mode === 'split' ? <ListRow title="You" subtitle="Your share" left={<Avatar name="Leila Haddad" size="sm" />} right={<AnimatedNumber value={shares[0]} prefix={money.symbol} decimals={money.digits} variant="bodyStrong" from={shares[0]} />} /> : null}
            {chosen.map((c, i) => (
              <ListRow
                key={c.id}
                title={c.name}
                subtitle={mode === 'split' ? 'Owes you' : 'Will be asked'}
                left={<Avatar name={c.name} size="sm" />}
                right={<AnimatedNumber value={shares[mode === 'split' ? i + 1 : i]} from={shares[mode === 'split' ? i + 1 : i]} prefix={money.symbol} decimals={money.digits} variant="bodyStrong" />}
              />
            ))}
          </ListGroup>
          <Text variant="footnote" color="textSubtle">
            They get a payment link by message. Money lands in your wallet instantly.
          </Text>
        </StaggerItem>
      ) : null}
    </Screen>
  );
}
