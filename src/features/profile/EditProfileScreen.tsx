import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Mail } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { AsyncView, AvatarPicker, AvatarPickerSkeleton, FormScreen, MeAvatar, PhoneField, TextField, TextFieldSkeleton, useFieldChain } from '@/components';
import { Button, goBack, Skeleton, SkeletonLine, toast, useTheme } from '@/design-system';
import { delay, type User } from '@/services';
import { useProfileStore } from '@/store';

import { profileSchema, type ProfileValues } from './schemas';
import { useProfile } from './use-profile';

const AVATAR = 96;

function EditForm({ user, avatar: initialAvatar }: { user: User; avatar: number | null }) {
  const { spacing } = useTheme();
  const updateProfile = useProfileStore((s) => s.updateProfile);
  const [avatar, setAvatar] = useState(initialAvatar);
  const lastName = user.name.replace(user.firstName, '').trim();
  const { control, handleSubmit, setFocus, formState } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: user.firstName, lastName, email: user.email, phone: user.phone, city: user.city },
    mode: 'onTouched',
  });

  const submit = handleSubmit(async (values) => {
    await delay(600);
    updateProfile(values, avatar);
    toast.success('Profile updated');
    goBack();
  });

  const chain = useFieldChain(setFocus, ['firstName', 'lastName', 'email', 'phone', 'city'], () => !formState.isSubmitting && submit());

  return (
    <FormScreen header={{ title: 'Edit profile', back: true }} submitLabel="Save changes" onSubmit={() => submit()} submitting={formState.isSubmitting} disabled={!formState.isDirty && avatar === initialAvatar}>
      <View style={{ alignItems: 'center', gap: spacing.md }}>
        <MeAvatar name={user.name} avatar={avatar} size={AVATAR} ring />
        <AvatarPicker value={avatar} onChange={setAvatar} />
        {avatar !== null ? <Button label="Use my initials" variant="ghost" size="sm" fullWidth={false} onPress={() => setAvatar(null)} /> : null}
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <TextField control={control} name="firstName" label="First name" autoCapitalize="words" autoComplete="given-name" textContentType="givenName" maxLength={40} {...chain('firstName')} />
        </View>
        <View style={{ flex: 1 }}>
          <TextField control={control} name="lastName" label="Last name" autoCapitalize="words" autoComplete="family-name" textContentType="familyName" maxLength={40} {...chain('lastName')} />
        </View>
      </View>
      <TextField control={control} name="email" label="Email" leftIcon={Mail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" formatOnBlur={(v) => v.trim()} {...chain('email')} />
      <PhoneField control={control} name="phone" label="Phone" helper="Only used to reach you about a delivery." />
      <TextField control={control} name="city" label="City" leftIcon={Building2} autoCapitalize="words" textContentType="addressCity" {...chain('city')} />
    </FormScreen>
  );
}

// Mirrors EditForm: avatar and picker, the name pair, email, phone with helper, city.
function EditProfileSkeleton() {
  const { spacing } = useTheme();
  return (
    <>
      <View style={{ alignItems: 'center', gap: spacing.md }}>
        <Skeleton circle={AVATAR} />
        <AvatarPickerSkeleton />
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <TextFieldSkeleton />
        </View>
        <View style={{ flex: 1 }}>
          <TextFieldSkeleton />
        </View>
      </View>
      <TextFieldSkeleton />
      <View style={{ gap: spacing.xs + 2 }}>
        <TextFieldSkeleton />
        <View style={{ paddingHorizontal: spacing.xs }}>
          <SkeletonLine variant="footnote" width="65%" />
        </View>
      </View>
      <TextFieldSkeleton />
    </>
  );
}

export function EditProfileScreen() {
  const { state, user, avatar } = useProfile();
  if (!user) {
    return (
      <FormScreen header={{ title: 'Edit profile', back: true }} submitLabel="Save changes" onSubmit={() => undefined} disabled>
        <AsyncView state={state} skeleton={<EditProfileSkeleton />}>
          {() => null}
        </AsyncView>
      </FormScreen>
    );
  }
  return <EditForm user={user} avatar={avatar} />;
}
