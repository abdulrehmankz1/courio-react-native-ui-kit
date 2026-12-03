import { zodResolver } from '@hookform/resolvers/zod';
import { BellRing, Bookmark, KeyRound } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { FormScreen, SettingsGroup, SettingsRow, TextField, TextFieldSkeleton } from '@/components';
import { goBack, ListGroup, ListRowSkeleton, toast } from '@/design-system';
import { StaggerItem, useSafeAction } from '@/motion';
import type { Tracking } from '@/services';

import { OrderAsync } from './components/OrderAsync';
import { OrderSummary, OrderSummarySkeleton } from './components/OrderSummary';
import { ReasonList, type Reason } from './components/ReasonList';
import { useRouteId, useTrackingData } from './hooks';
import { instructionsSchema, type InstructionsValues } from './schemas';
import { useOrderActivityStore, type DropOffPreference } from './store';

const PREFERENCES: readonly Reason<DropOffPreference>[] = [
  { value: 'hand', label: 'Hand it to me', description: 'The courier waits up to 5 minutes' },
  { value: 'door', label: 'Leave at my door', description: 'A photo is taken as proof' },
  { value: 'concierge', label: 'Leave with the doorman or concierge' },
  { value: 'neighbor', label: 'Leave with a neighbor', description: 'Add their apartment number in the note' },
];

function InstructionsForm({ data }: { data: Tracking }) {
  const id = data.order.id;
  const saved = useOrderActivityStore((s) => s.instructions[id]);
  const save = useOrderActivityStore((s) => s.setInstructions);
  const [saving, setSaving] = useState(false);
  const runOnce = useSafeAction();
  const { control, handleSubmit } = useForm<InstructionsValues>({
    resolver: zodResolver(instructionsSchema),
    mode: 'onTouched',
    defaultValues: saved ?? { preference: 'hand', gateCode: '', note: data.order.recipient.note ?? '', ringBell: true, remember: false },
  });
  const courier = data.courier?.name.split(' ')[0] ?? 'your courier';

  const submit = handleSubmit((values) => {
    setSaving(true);
    runOnce(() => {
      save(id, values);
      toast.success('Instructions saved', `We sent them to ${courier}.`);
      goBack();
    }, 600);
  });

  return (
    <FormScreen header={{ title: 'Delivery instructions', back: true }} submitLabel="Save instructions" onSubmit={() => submit()} submitting={saving}>
      <StaggerItem index={0}>
        <OrderSummary order={data.order} caption={`${data.order.drop.line1}, ${data.order.drop.area}`} />
      </StaggerItem>
      <StaggerItem index={1}>
        <Controller control={control} name="preference" render={({ field }) => <ReasonList title="Drop-off" reasons={PREFERENCES} value={field.value} onChange={field.onChange} />} />
      </StaggerItem>
      <StaggerItem index={2}>
        <TextField
          control={control}
          name="gateCode"
          label="Gate or building code"
          placeholder="e.g. 4521#"
          leftIcon={KeyRound}
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="off"
          maxLength={10}
          format={(t) => t.toUpperCase().replace(/[^0-9A-Z#*]/g, '')}
          accessibilityHint="Digits, letters, # or *"
          helper="Only shared with the courier on this delivery"
        />
      </StaggerItem>
      <StaggerItem index={3}>
        <TextField control={control} name="note" label="Note for the courier" placeholder="Buzz 5C, side entrance on Bedford Ave" multiline maxLength={200} counter />
      </StaggerItem>
      <StaggerItem index={4}>
        <SettingsGroup footer="Saved instructions are used for every delivery to this address.">
          <Controller
            control={control}
            name="ringBell"
            render={({ field }) => <SettingsRow type="toggle" icon={BellRing} title="Ring the bell" subtitle="Turn off if someone is sleeping" value={field.value} onValueChange={field.onChange} />}
          />
          <Controller
            control={control}
            name="remember"
            render={({ field }) => <SettingsRow type="toggle" icon={Bookmark} title="Save for this address" value={field.value} onValueChange={field.onChange} />}
          />
        </SettingsGroup>
      </StaggerItem>
    </FormScreen>
  );
}

export function InstructionsScreen() {
  const state = useTrackingData(useRouteId());
  if (state.data) return <InstructionsForm data={state.data} />;
  return (
    <FormScreen header={{ title: 'Delivery instructions', back: true }} submitLabel="Save instructions" onSubmit={() => undefined} disabled>
      <OrderAsync
        state={state}
        skeleton={
          <>
            <OrderSummarySkeleton />
            <ReasonList title="Drop-off" reasons={PREFERENCES} value={null} onChange={() => undefined} />
            <TextFieldSkeleton />
            <TextFieldSkeleton multiline />
            <ListGroup footer="Saved instructions are used for every delivery to this address.">
              <ListRowSkeleton />
              <ListRowSkeleton subtitle={false} />
            </ListGroup>
          </>
        }
      >
        {() => null}
      </OrderAsync>
    </FormScreen>
  );
}
