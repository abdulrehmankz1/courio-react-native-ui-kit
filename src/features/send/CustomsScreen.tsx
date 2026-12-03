import { router } from 'expo-router';
import { Minus, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ErrorText } from '@/accessibility';
import { formatAmountInput, sanitizeAmount, useFocusChain } from '@/components';
import { Button, Card, Checkbox, IconButton, Input, Radio, Row, Screen, SegmentedControl, Text, toast, useTheme } from '@/design-system';
import { useEntering, useExiting, useLayoutTransition } from '@/motion';
import { convertMoney, convertUsd, CURRENCY_NAME } from '@/services';
import { useMoney, useSendDraftStore } from '@/store';

import { CUSTOMS_CATEGORIES, declaredTotal, DUTY_FREE_LIMIT, estimatedDuty, firstCustomsError, hasCustomsErrors, useCustomsStore, validateCustoms, type CustomsItem } from './customs-store';

type ItemErrors = { description?: string; value?: string };

function ItemCard({ item, index, errors, submitted, removable }: { item: CustomsItem; index: number; errors?: ItemErrors; submitted: boolean; removable: boolean }) {
  const { spacing } = useTheme();
  const [touched, setTouched] = useState<Record<keyof ItemErrors, boolean>>({ description: false, value: false });
  const fields = useFocusChain(['description', 'value'] as const);
  const shown = (key: keyof ItemErrors) => (submitted || touched[key] ? errors?.[key] : undefined);
  const touch = (key: keyof ItemErrors) => setTouched((t) => (t[key] ? t : { ...t, [key]: true }));
  const update = useCustomsStore((s) => s.updateItem);
  const money = useMoney();
  const remove = useCustomsStore((s) => s.removeItem);
  return (
    <Card padding="lg">
      <View style={{ gap: spacing.md }}>
        <Row justify="between">
          <Text variant="overline" color="textSubtle" uppercase>
            Item {index + 1}
          </Text>
          {removable ? <IconButton icon={Trash2} label={`Remove item ${index + 1}`} size="sm" color="danger" onPress={() => remove(item.id)} /> : null}
        </Row>
        <Input
          ref={fields.ref('description')}
          placeholder="What is it? e.g. Wool sweater"
          value={item.description}
          onChangeText={(description) => update(item.id, { description })}
          onBlur={() => touch('description')}
          error={shown('description')}
          autoCapitalize="sentences"
          maxLength={60}
          accessibilityLabel={`Item ${index + 1} description`}
          {...fields.chain('description')}
        />
        <Row gap="md" align="flex-start">
          <View style={{ flex: 1 }}>
            <Input
              ref={fields.ref('value')}
              placeholder={`Value in ${money.currency}`}
              keyboardType="decimal-pad"
              inputMode="decimal"
              value={item.value}
              onChangeText={(value) => update(item.id, { value: sanitizeAmount(value, { decimals: money.digits, maxIntegerDigits: 6 }) })}
              onBlur={() => {
                touch('value');
                update(item.id, { value: formatAmountInput(item.value, money.digits) });
              }}
              error={shown('value')}
              accessibilityLabel={`Item ${index + 1} value in ${CURRENCY_NAME[money.currency]}`}
              accessibilityHint="Value of one item, up to two decimal places"
              {...fields.chain('value')}
            />
          </View>
          <Row gap="xs" style={{ minHeight: 56 }}>
            <IconButton icon={Minus} label="Decrease quantity" variant="tonal" size="sm" disabled={item.quantity <= 1} onPress={() => update(item.id, { quantity: item.quantity - 1 })} />
            <Text variant="headline" tabular style={{ minWidth: 28, textAlign: 'center' }} accessibilityLabel={`Quantity ${item.quantity}`}>
              {item.quantity}
            </Text>
            <IconButton icon={Plus} label="Increase quantity" variant="tonal" size="sm" disabled={item.quantity >= 99} onPress={() => update(item.id, { quantity: item.quantity + 1 })} />
          </Row>
        </Row>
      </View>
    </Card>
  );
}

export function CustomsScreen() {
  const { spacing } = useTheme();
  const entering = useEntering();
  const exiting = useExiting();
  const layout = useLayoutTransition();
  const draft = useCustomsStore();
  const drop = useSendDraftStore((s) => s.drop);
  const [submitted, setSubmitted] = useState(false);
  const money = useMoney();
  const errors = validateCustoms(draft, money.currency);
  const total = declaredTotal(draft.items);
  const duty = convertUsd(estimatedDuty(convertMoney(money.money(total), 'USD').amount), money.currency);

  const next = () => {
    setSubmitted(true);
    if (!hasCustomsErrors(errors)) router.push('/send/package');
    else toast.error('Check the declaration', firstCustomsError(errors));
  };

  return (
    <Screen header={{ title: 'Customs declaration', subtitle: drop ? `Shipping to ${drop.country}` : undefined, back: true }} footer={<Button label="Continue to parcel" onPress={next} />}>
      <Text variant="body" color="textMuted" style={{ marginTop: spacing.sm }}>
        Customs officers in {drop?.country ?? 'the destination country'} use this to clear your parcel. Be specific: vague descriptions cause delays.
      </Text>

      <View style={{ gap: spacing.sm }}>
        <Text variant="title3">Type of shipment</Text>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.sm }}>
          {CUSTOMS_CATEGORIES.map((c) => (
            <View key={c} style={{ width: '50%' }}>
              <Radio label={c} selected={draft.category === c} onPress={() => draft.setCategory(c)} />
            </View>
          ))}
        </View>
        {submitted && errors.category ? (
          <ErrorText field="Category">{errors.category}</ErrorText>
        ) : null}
      </View>

      <View style={{ gap: spacing.md }}>
        <Text variant="title3">Contents</Text>
        {draft.items.map((item, i) => (
          <Animated.View key={item.id} entering={entering(0)} exiting={exiting} layout={layout}>
            <ItemCard item={item} index={i} errors={errors.items[item.id]} submitted={submitted} removable={draft.items.length > 1} />
          </Animated.View>
        ))}
        <Animated.View layout={layout}>
          <Button label="Add another item" variant="secondary" leftIcon={Plus} onPress={draft.addItem} disabled={draft.items.length >= 10} />
        </Animated.View>
      </View>

      <Animated.View layout={layout} style={{ gap: spacing.md }}>
        <Text variant="title3">Duties and taxes</Text>
        <SegmentedControl
          accessibilityLabel="Who pays duties"
          options={[
            { value: 'recipient', label: 'Recipient pays' },
            { value: 'sender', label: 'I pay now' },
          ]}
          value={draft.dutiesPaidBy}
          onChange={draft.setDutiesPaidBy}
        />
        <Card variant="filled" padding="lg">
          <Row justify="between">
            <Text variant="callout" color="textMuted">
              Declared value
            </Text>
            <Text variant="bodyStrong" tabular>
              {money.format(total)}
            </Text>
          </Row>
          <Row justify="between" style={{ marginTop: spacing.sm }}>
            <Text variant="callout" color="textMuted">
              Estimated duties
            </Text>
            <Text variant="bodyStrong" tabular color={duty ? 'text' : 'success'}>
              {duty ? money.format(duty) : `None under ${money.format(money.fromUsd(DUTY_FREE_LIMIT), { decimals: false })}`}
            </Text>
          </Row>
          <Text variant="footnote" color="textSubtle" style={{ marginTop: spacing.sm }}>
            {draft.dutiesPaidBy === 'sender' ? 'Added to your total so the recipient pays nothing at the door.' : 'The carrier collects duties from the recipient before delivery.'}
          </Text>
        </Card>
        <Checkbox checked={draft.certified} onChange={draft.setCertified} error={submitted && !!errors.certified} label="I confirm this declaration is accurate and the parcel contains no restricted items." />
        {submitted && errors.certified ? (
          <ErrorText>{errors.certified}</ErrorText>
        ) : null}
      </Animated.View>
    </Screen>
  );
}
