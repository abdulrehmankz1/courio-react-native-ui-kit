import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams } from 'expo-router';
import { Building2, Map as MapIcon, MapPinned, MapPinOff, Tag as TagIcon, Trash2, User } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { View } from 'react-native';

import { ADDRESS_KIND_ICON, CountryField, PhoneField, postalRule, sanitizePostal, TextField, TextFieldSkeleton, useFieldChain } from '@/components';
import { Button, Card, Chip, Dialog, EmptyState, goBack, Row, Screen, Skeleton, SkeletonLine, Switch, Text, toast, useDisclosure, useTheme } from '@/design-system';
import { getAddress, isPhoneCountry, useService, type AddressKind } from '@/services';

import { addressSchema, describePin, emptyAddressForm, MAP_CENTER, NEW_PLACE_ORIGIN, pinToLatLng, postalLabel, toAddressForm, toAddressInput, type AddressForm } from './address-logic';
import { useAddressBook } from './address-store';
import { PinMap, type MapPoint } from './components/PinMap';

const KINDS: readonly { value: AddressKind; label: string }[] = [
  { value: 'home', label: 'Home' },
  { value: 'work', label: 'Work' },
  { value: 'other', label: 'Other' },
];

// Mirrors the form: kind chips, fields (area and city side by side), contact, phone and the default card.
function AddressFormSkeleton() {
  const { spacing, layout: touch } = useTheme();
  return (
    <View style={{ gap: spacing.lg }} accessibilityLabel="Loading place" accessibilityRole="progressbar">
      <Row gap="sm">
        {KINDS.map((k) => (
          <Skeleton key={k.value} width={88} height={touch.minTouch - 4} radius="pill" />
        ))}
      </Row>
      <TextFieldSkeleton />
      <TextFieldSkeleton />
      <TextFieldSkeleton />
      <Row gap="md" align="flex-start">
        <View style={{ flex: 1 }}>
          <TextFieldSkeleton />
        </View>
        <View style={{ flex: 1 }}>
          <TextFieldSkeleton />
        </View>
      </Row>
      <TextFieldSkeleton />
      <TextFieldSkeleton />
      <Card variant="outlined" padding="lg">
        <Row gap="md">
          <View style={{ flex: 1 }}>
            <SkeletonLine variant="bodyStrong" width="45%" />
            <SkeletonLine variant="footnote" width="70%" />
          </View>
          <Skeleton width={50} height={30} radius="pill" />
        </Row>
      </Card>
    </View>
  );
}

export function AddressEditScreen() {
  const { spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useService(() => (id ? getAddress(id) : Promise.resolve(null)), [id]);
  const confirmDelete = useDisclosure();
  const [deleting, setDeleting] = useState(false);
  const [pin, setPin] = useState<MapPoint>(MAP_CENTER);
  const { control, handleSubmit, reset, setValue, getValues, setFocus, formState } = useForm<AddressForm>({ defaultValues: emptyAddressForm(), resolver: zodResolver(addressSchema), mode: 'onTouched' });
  const watched = useWatch({ control, name: 'country' });
  const country = isPhoneCountry(watched) ? watched : 'US';
  const near = describePin(pin);

  // The mini map is centred on the saved place, so its pin starts at the centre.
  useEffect(() => {
    if (existing.data) reset(toAddressForm(existing.data));
  }, [existing.data, reset]);

  const movePin = (p: MapPoint) => {
    setPin(p);
    if (!getValues('line1')) setValue('line1', describePin(p).street, { shouldValidate: false });
  };

  const save = handleSubmit(async (values) => {
    try {
      await useAddressBook.getState().save(toAddressInput(values, pinToLatLng(existing.data ?? NEW_PLACE_ORIGIN, pin), id));
      toast.success(id ? `${values.label} updated` : `${values.label} saved`);
      goBack();
    } catch (e) {
      toast.error('Could not save this place', e instanceof Error ? e.message : undefined);
    }
  });

  const remove = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await useAddressBook.getState().remove(id);
      toast.success('Place deleted');
      goBack();
    } catch (e) {
      toast.error('Could not delete this place', e instanceof Error ? e.message : undefined);
    } finally {
      setDeleting(false);
    }
  };

  const loading = !!id && existing.loading && !existing.data;
  const failed = !!id && !!existing.error && !existing.data;
  const chain = useFieldChain(setFocus, ['label', 'line1', 'area', 'city', 'postcode', 'contactName', 'phone']);
  const postal = postalRule(country);
  const postalName = postalLabel(country);

  if (failed) {
    return (
      <Screen header={{ title: 'Edit place', back: true }}>
        <EmptyState icon={MapPinOff} title="This place didn’t load" message={existing.error?.message ?? 'Check your connection and try again.'} action={{ label: 'Try again', onPress: existing.refetch }} secondaryAction={{ label: 'Back to places', onPress: () => goBack() }} />
      </Screen>
    );
  }

  return (
    <Screen
      header={{ title: id ? 'Edit place' : 'New place', back: true }}
      footer={<Button label={id ? 'Save changes' : 'Save place'} onPress={() => save()} loading={formState.isSubmitting} disabled={loading} />}
      overlay={
        <Dialog
          visible={confirmDelete.visible}
          onClose={confirmDelete.close}
          tone="danger"
          icon={Trash2}
          title={`Delete ${existing.data?.label ?? 'this place'}?`}
          message="Scheduled deliveries to this address keep their route."
          actions={[
            { label: 'Cancel', tone: 'cancel' },
            { label: 'Delete', tone: 'danger', onPress: remove },
          ]}
        />
      }
    >
      <PinMap value={pin} onChange={movePin} caption={`Pin near ${near.cross}. Drag it to the exact entrance.`} />

      {loading ? (
        <AddressFormSkeleton />
      ) : (
        <View style={{ gap: spacing.lg }}>
          <Controller
            control={control}
            name="kind"
            render={({ field }) => (
              <Row gap="sm" accessibilityRole="radiogroup" accessibilityLabel="Type of place">
                {KINDS.map((k) => (
                  <Chip key={k.value} label={k.label} icon={ADDRESS_KIND_ICON[k.value]} selected={field.value === k.value} onPress={() => field.onChange(k.value)} />
                ))}
              </Row>
            )}
          />
          <TextField control={control} name="label" label="Name" leftIcon={TagIcon} placeholder="e.g. Gym or Office" autoCapitalize="words" maxLength={30} {...chain('label')} />
          <CountryField control={control} name="country" onPicked={(code) => setValue('postcode', sanitizePostal(getValues('postcode'), code), { shouldValidate: formState.isSubmitted })} />
          <TextField control={control} name="line1" label="Street and number" leftIcon={MapPinned} placeholder="Street, number and apartment" autoComplete="address-line1" textContentType="streetAddressLine1" autoCapitalize="words" {...chain('line1')} />
          <Row gap="md" align="flex-start">
            <View style={{ flex: 1 }}>
              <TextField control={control} name="area" label="Area" leftIcon={MapIcon} placeholder="Neighbourhood" autoCapitalize="words" textContentType="sublocality" {...chain('area')} />
            </View>
            <View style={{ flex: 1 }}>
              <TextField control={control} name="city" label="City" leftIcon={Building2} placeholder="City" autoCapitalize="words" textContentType="addressCity" {...chain('city')} />
            </View>
          </Row>
          {postal ? (
            <TextField
              control={control}
              name="postcode"
              label={`${postalName} (optional)`}
              placeholder={postal.example || postalName}
              keyboardType={postal.numeric ? 'number-pad' : 'numbers-and-punctuation'}
              autoCapitalize="characters"
              autoCorrect={false}
              autoComplete="postal-code"
              textContentType="postalCode"
              maxLength={postal.maxLength}
              format={(t) => sanitizePostal(t, country)}
              accessibilityHint={postal.example ? `Like ${postal.example}` : undefined}
              {...chain('postcode')}
            />
          ) : null}
          <TextField control={control} name="contactName" label="Contact at this place" leftIcon={User} placeholder="Name of the person there" autoComplete="name" textContentType="name" autoCapitalize="words" {...chain('contactName')} />
          <PhoneField key={country} control={control} name="phone" label="Phone" placeholder="Phone number" defaultCountry={country} {...chain('phone')} />
          <Card variant="outlined" padding="lg">
            <Controller
              control={control}
              name="isDefault"
              render={({ field }) => (
                <Row gap="md">
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyStrong">Default pickup</Text>
                    <Text variant="footnote" color="textMuted">
                      New deliveries start from here.
                    </Text>
                  </View>
                  <Switch label="Default pickup" value={field.value} onValueChange={field.onChange} />
                </Row>
              )}
            />
          </Card>
          {id && existing.data && !existing.data.isDefault ? <Button label="Delete place" variant="danger" leftIcon={Trash2} loading={deleting} onPress={confirmDelete.open} /> : null}
        </View>
      )}
    </Screen>
  );
}
