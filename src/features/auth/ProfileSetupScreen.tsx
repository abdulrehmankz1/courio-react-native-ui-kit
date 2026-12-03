import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import Animated from 'react-native-reanimated';

import { AvatarPicker, TextField } from '@/components';
import { Button, Text, toast, useTheme } from '@/design-system';
import { avatars } from '@/illustrations';
import { haptic, StaggerItem, useEntering } from '@/motion';
import { NAME_MAX } from '@/services';
import { useProfileStore } from '@/store';

import { FlowScreen } from './components/FlowScreen';
import { profileSetupSchema, type ProfileSetupValues } from './schemas';
import { SETUP_STEPS } from './setup-steps';

export function ProfileSetupScreen() {
  const { spacing, layout, colors, illustration } = useTheme();
  const entering = useEntering();
  const { width } = useWindowDimensions();
  const overrides = useProfileStore((s) => s.overrides);
  const savedAvatar = useProfileStore((s) => s.avatar);
  const updateProfile = useProfileStore((s) => s.updateProfile);
  const { control, handleSubmit, setFocus } = useForm<ProfileSetupValues>({
    resolver: zodResolver(profileSetupSchema),
    mode: 'onTouched',
    defaultValues: { firstName: overrides.firstName ?? '', lastName: overrides.lastName ?? '', avatar: savedAvatar ?? 2 },
  });
  const [avatar, firstName, lastName] = useWatch({ control, name: ['avatar', 'firstName', 'lastName'] });
  const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
  const Preview = avatars[avatar] ?? avatars[0];

  const submit = handleSubmit(
    ({ firstName: first, lastName, avatar: picked }) => {
      updateProfile({ firstName: first, lastName }, picked);
      router.push('/set-pin');
    },
    () => haptic('error'),
  );

  return (
    <FlowScreen
      steps={SETUP_STEPS}
      step={1}
      centered={false}
      title="Make it yours"
      subtitle="Couriers see your first name and avatar at pickup."
      footer={<Button label="Continue" onPress={() => submit()} />}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <Animated.View key={avatar} entering={entering(0, 'zoom')} style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' }}>
          <Preview size={80} palette={illustration} />
        </Animated.View>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text variant="title3" numberOfLines={1} color={fullName ? 'text' : 'textMuted'}>
            {fullName || 'Add your name'}
          </Text>
          <Text variant="subhead" color="textMuted">
            {fullName ? 'This is how you’ll appear to couriers.' : 'Type it below to see your card.'}
          </Text>
        </View>
      </View>
      <StaggerItem index={1} style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <TextField control={control} name="firstName" label="First name" placeholder="First name" autoComplete="given-name" textContentType="givenName" autoCapitalize="words" maxLength={NAME_MAX} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => setFocus('lastName')} />
        </View>
        <View style={{ flex: 1 }}>
          <TextField control={control} name="lastName" label="Last name" placeholder="Last name" autoComplete="family-name" textContentType="familyName" autoCapitalize="words" maxLength={NAME_MAX} returnKeyType="done" onSubmitEditing={() => submit()} />
        </View>
      </StaggerItem>
      <StaggerItem index={2} style={{ gap: spacing.md }}>
        <Text variant="subhead" weight="semibold">
          Pick an avatar
        </Text>
        <Controller control={control} name="avatar" render={({ field }) => <AvatarPicker layout="grid" value={field.value} onChange={field.onChange} onUploadPhoto={() => toast.comingSoon('Photo upload')} width={Math.min(width, layout.maxContentWidth) - layout.screenGutter * 2} />} />
      </StaggerItem>
    </FlowScreen>
  );
}
