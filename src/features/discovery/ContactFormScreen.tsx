import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, User } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { PhoneField, TextField, useFieldChain } from '@/components';
import { Button, Card, goBack, Row, Screen, Switch, Text, toast, useTheme } from '@/design-system';
import { saveContact } from '@/services';

import { CONTACT_PHONE_COUNTRY, contactSchema, emptyContactForm, toContactInput, type ContactForm } from './contact-logic';

export function ContactFormScreen() {
  const { spacing } = useTheme();
  const { control, handleSubmit, setFocus, formState } = useForm<ContactForm>({ defaultValues: emptyContactForm(), resolver: zodResolver(contactSchema), mode: 'onTouched' });
  const chain = useFieldChain(setFocus, ['name', 'city', 'phone']);

  const save = handleSubmit(async (values) => {
    try {
      await saveContact(toContactInput(values));
      toast.success(`${values.name.trim()} added`);
      goBack();
    } catch (e) {
      toast.error('Could not add this contact', e instanceof Error ? e.message : undefined);
    }
  });

  return (
    <Screen header={{ title: 'New contact', back: true }} footer={<Button label="Save contact" onPress={() => save()} loading={formState.isSubmitting} />}>
      <View style={{ gap: spacing.lg }}>
        <TextField control={control} name="name" label="Name" leftIcon={User} placeholder="Full name" autoComplete="name" textContentType="name" autoCapitalize="words" maxLength={40} {...chain('name')} />
        <TextField control={control} name="city" label="City" leftIcon={Building2} placeholder="City" autoCapitalize="words" textContentType="addressCity" {...chain('city')} />
        <PhoneField control={control} name="phone" label="Phone" placeholder="Phone number" defaultCountry={CONTACT_PHONE_COUNTRY} {...chain('phone')} />
        <Card variant="outlined" padding="lg">
          <Controller
            control={control}
            name="favourite"
            render={({ field }) => (
              <Row gap="md">
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong">Favourite</Text>
                  <Text variant="footnote" color="textMuted">
                    Pin this contact to the top of your address book.
                  </Text>
                </View>
                <Switch label="Favourite" value={field.value} onValueChange={field.onChange} />
              </Row>
            )}
          />
        </Card>
      </View>
    </Screen>
  );
}
