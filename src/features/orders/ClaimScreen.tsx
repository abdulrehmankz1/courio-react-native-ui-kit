import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { feedback } from '@/audio';
import { formatAmountInput, FormScreen, sanitizeAmount, TextField, TextFieldSkeleton } from '@/components';
import { Card, EmptyState, IconLabel, Screen, Text, useTheme } from '@/design-system';
import { Success } from '@/illustrations';
import { StaggerItem, useSafeAction } from '@/motion';
import { currencyDigits, formatMoney, type Order, type Tracking } from '@/services';

import { OrderAsync } from './components/OrderAsync';
import { OrderBlocked } from './components/OrderBlocked';
import { NoticeCardSkeleton, OrderSummary, OrderSummarySkeleton } from './components/OrderSummary';
import { PhotoPicker, PhotoPickerSkeleton, usePhotoUploads } from './components/PhotoPicker';
import { ReasonList, type Reason } from './components/ReasonList';
import { useRouteId, useTrackingData } from './hooks';
import { canDo } from './order-rules';
import { claimSchemaFor, type ClaimValues } from './schemas';

const KINDS: readonly Reason<ClaimValues['kind']>[] = [
  { value: 'damaged', label: 'Damaged', description: 'The parcel or its contents are broken' },
  { value: 'missing', label: 'Items missing', description: 'The parcel arrived but something is not inside' },
  { value: 'lost', label: 'Lost in transit', description: 'The parcel never arrived' },
];

const coverageFor = (order: Order) => {
  const insured = order.priceLines.some((l) => l.kind === 'insurance');
  return { insured, limit: { amount: insured ? 500 : 100, currency: order.total.currency } };
};

function Coverage({ order }: { order: Order }) {
  const { insured, limit } = coverageFor(order);
  return (
    <Card variant="peach">
      <IconLabel
        icon={ShieldCheck}
        iconColor="primary"
        variant="bodyStrong"
        align="start"
        gap="md"
        fill
        label={
          <View style={{ gap: 2 }}>
            <Text variant="bodyStrong">
              {insured ? 'Courio Protect' : 'Standard cover'} · up to {formatMoney(limit, { decimals: false })}
            </Text>
            <Text variant="subhead" color="textMuted">
              Claims are reviewed within 2 business days. Keep the packaging until we reply.
            </Text>
          </View>
        }
      />
    </Card>
  );
}

function ClaimForm({ data, onDone }: { data: Tracking; onDone: () => void }) {
  const { order } = data;
  const uploads = usePhotoUploads(4);
  const [saving, setSaving] = useState(false);
  const runOnce = useSafeAction();
  const [schema] = useState(() => claimSchemaFor(coverageFor(order).limit));
  const { control, handleSubmit, setValue, setFocus, formState } = useForm<ClaimValues>({ resolver: zodResolver(schema), mode: 'onTouched', defaultValues: { kind: 'damaged', value: '', description: '', photos: 0 } });
  const decimals = currencyDigits(order.total.currency);
  const uploaded = uploads.photos.filter((p) => p.uploaded).length;

  useEffect(() => {
    setValue('photos', uploaded, { shouldValidate: formState.isSubmitted });
  }, [formState.isSubmitted, setValue, uploaded]);

  const submit = handleSubmit(() => {
    setSaving(true);
    runOnce(onDone, 900);
  });

  return (
    <FormScreen header={{ title: 'Insurance claim', back: true }} submitLabel="Submit claim" onSubmit={() => submit()} submitting={saving} disabled={uploads.uploading}>
      <StaggerItem index={0}>
        <OrderSummary order={order} />
      </StaggerItem>
      <StaggerItem index={1}>
        <Coverage order={order} />
      </StaggerItem>
      <StaggerItem index={2}>
        <Controller control={control} name="kind" render={({ field }) => <ReasonList title="What happened?" reasons={KINDS} value={field.value} onChange={field.onChange} />} />
      </StaggerItem>
      <StaggerItem index={3}>
        <TextField
          control={control}
          name="value"
          label="Value of affected items"
          placeholder={decimals ? '0.00' : '0'}
          keyboardType={decimals ? 'decimal-pad' : 'number-pad'}
          inputMode={decimals ? 'decimal' : 'numeric'}
          format={(t) => sanitizeAmount(t, { decimals, maxIntegerDigits: 6 })}
          formatOnBlur={(t) => formatAmountInput(t, decimals)}
          accessibilityHint={decimals ? 'Up to two decimal places' : 'Whole amounts only'}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => setFocus('description')}
          right={
            <Text variant="callout" color="textMuted">
              {order.total.currency}
            </Text>
          }
        />
      </StaggerItem>
      <StaggerItem index={4}>
        <TextField control={control} name="description" label="Describe the damage or loss" placeholder={`What arrived damaged or missing from "${order.package.description}"? Describe the box and the items.`} multiline maxLength={800} counter />
      </StaggerItem>
      <StaggerItem index={5}>
        <PhotoPicker uploads={uploads} helper="Show the outer box, the label and the damaged items." error={formState.errors.photos?.message} />
      </StaggerItem>
    </FormScreen>
  );
}

export function ClaimScreen() {
  const id = useRouteId();
  const state = useTrackingData(id);
  const { illustration } = useTheme();
  const [done, setDone] = useState(false);

  if (done && state.data) {
    return (
      <Screen header={{ title: 'Claim submitted', variant: 'transparent', back: false }}>
        <EmptyState
          illustration={<Success width={220} palette={illustration} />}
          title={`Claim ${state.data.order.code.replace('CR', 'CL')} submitted`}
          message="We'll review it within 2 business days and reply by email and in the app. Payouts go to your Courio Wallet."
          action={{ label: 'View order', onPress: () => router.dismissTo({ pathname: '/orders/[id]', params: { id } }) }}
          secondaryAction={{ label: 'Chat with support', onPress: () => router.replace('/help/support-chat') }}
        />
      </Screen>
    );
  }
  if (state.data && !canDo('claim', state.data.order))
    return (
      <Screen header={{ title: 'Insurance claim', back: true }}>
        <OrderBlocked action="claim" order={state.data.order} />
      </Screen>
    );
  if (state.data)
    return (
      <ClaimForm
        data={state.data}
        onDone={() => {
          setDone(true);
          feedback.success();
        }}
      />
    );
  return (
    <FormScreen header={{ title: 'Insurance claim', back: true }} submitLabel="Submit claim" onSubmit={() => undefined} disabled>
      <OrderAsync
        state={state}
        skeleton={
          <>
            <OrderSummarySkeleton />
            <NoticeCardSkeleton />
            <ReasonList title="What happened?" reasons={KINDS} value="damaged" onChange={() => undefined} />
            <TextFieldSkeleton />
            <TextFieldSkeleton multiline />
            <PhotoPickerSkeleton />
          </>
        }
      >
        {() => null}
      </OrderAsync>
    </FormScreen>
  );
}
