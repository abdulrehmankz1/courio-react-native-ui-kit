import { zodResolver } from '@hookform/resolvers/zod';
import { router, useFocusEffect } from 'expo-router';
import { BookUser, MessageSquareText, User } from 'lucide-react-native';
import { useCallback, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { View } from 'react-native';

import { AsyncView, PhoneField, TextField } from '@/components';
import { Button, HScroll, Text, useTheme } from '@/design-system';
import { useProfile } from '@/features/profile/use-profile';
import { getContacts, useService } from '@/services';
import { useSendDraftStore } from '@/store';

import { ContactChip, ContactChipRowSkeleton } from './components/ContactChip';
import { SendStepScreen } from './components/SendStepScreen';
import { recipientSchema, type RecipientForm } from './send-logic';

export function SendRecipientScreen() {
  const { spacing } = useTheme();
  const setRecipient = useSendDraftStore((s) => s.setRecipient);
  const contacts = useService(getContacts, []);
  const { user: me } = useProfile();
  const { control, handleSubmit, reset, getValues, setFocus } = useForm<RecipientForm>({
    defaultValues: { note: '', ...useSendDraftStore.getState().recipient },
    resolver: zodResolver(recipientSchema),
    mode: 'onTouched',
  });
  const values = useWatch({ control });
  const phone = values.phone;

  useFocusEffect(
    useCallback(() => {
      const r = useSendDraftStore.getState().recipient;
      reset({ name: r.name, phone: r.phone, note: r.note ?? '' }, { keepDirtyValues: false });
    }, [reset]),
  );

  useEffect(() => {
    setRecipient({ name: values.name ?? '', phone: values.phone ?? '', note: values.note });
  }, [setRecipient, values.name, values.phone, values.note]);

  const choose = (name: string, number: string) => reset({ name, phone: number, note: getValues('note') }, { keepTouched: false });
  const favourites = (contacts.data ?? []).filter((c) => c.favourite);

  return (
    <SendStepScreen
      step={4}
      title="Who receives it?"
      cta="Add extras"
      onNext={handleSubmit((values) => {
        setRecipient(values);
        router.push('/send/extras');
      })}
    >
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text variant="overline" color="textSubtle" uppercase>
            Quick pick
          </Text>
          <Button label="Address book" variant="ghost" size="sm" fullWidth={false} leftIcon={BookUser} onPress={() => router.push({ pathname: '/contacts', params: { pick: 'recipient' } })} />
        </View>
        <AsyncView
          state={contacts}
          skeleton={<ContactChipRowSkeleton />}
        >
          {() => (
            <HScroll>
              {me ? <ContactChip name={me.name} caption="Me" selected={phone === me.phone} onPress={() => choose(me.name, me.phone)} /> : null}
              {favourites.map((c) => (
                <ContactChip key={c.id} name={c.name} selected={phone === c.phone} onPress={() => choose(c.name, c.phone)} />
              ))}
            </HScroll>
          )}
        </AsyncView>
      </View>

      <View style={{ gap: spacing.lg }}>
        <TextField control={control} name="name" label="Full name" leftIcon={User} placeholder="Recipient’s full name" autoComplete="name" textContentType="name" autoCapitalize="words" maxLength={60} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => setFocus('phone')} />
        <PhoneField control={control} name="phone" label="Phone" placeholder="Phone number" helper="We text a delivery code to this number" />
        <TextField control={control} name="note" label="Note for the courier (optional)" leftIcon={MessageSquareText} placeholder="e.g. gate code or which bell to ring" multiline maxLength={140} counter />
      </View>

    </SendStepScreen>
  );
}
