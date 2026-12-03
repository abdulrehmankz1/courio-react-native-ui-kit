import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { ArrowRight, AtSign } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import Animated from 'react-native-reanimated';

import { AuthLayout, AuthPrompt, PasswordField, PhoneField, SocialAuthButtons, TextField } from '@/components';
import { Button, Checkbox, IconLabel, PRESS_GUARD_MS, PressableScale, SegmentedControl, useTheme } from '@/design-system';
import { haptic, StaggerItem, useEntering } from '@/motion';

import { beginSignIn, signInWithEmail } from './api';
import { AuthBrand, AuthHeroArt } from './components/AuthHero';
import { LegalFooter } from './components/LegalFooter';
import { loginSchema, type LoginValues } from './schemas';
import { usePhoneLogin } from './use-phone-login';
import { useSocialSignIn } from './use-social-sign-in';

export function LoginScreen() {
  const { spacing, layout, radius } = useTheme();
  const social = useSocialSignIn();
  const entering = useEntering();
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const phone = usePhoneLogin();
  const { control, handleSubmit, setFocus } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '', remember: true },
  });

  const submit = handleSubmit(
    ({ email, password }) => {
      beginSignIn(() => signInWithEmail(email, password));
      router.push({ pathname: '/signing-in', params: { via: 'email' } });
    },
    () => haptic('error'),
  );

  return (
    <AuthLayout
      header={{ back: true }}
      brand={<AuthBrand />}
      art={<AuthHeroArt />}
      title="Pick up where you left off"
      subtitle="Your parcels, couriers and receipts are waiting."
      footer={
        <>
          <AuthPrompt question="New to Courio?" action="Create an account" onPress={() => router.replace('/signup')} />
          <PressableScale
            accessibilityRole="link"
            haptic="selection"
            pressGuardMs={PRESS_GUARD_MS}
            onPress={() => router.push('/track/guest')}
            style={{ alignSelf: 'center' }}
            contentStyle={{ minHeight: layout.minTouch, justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radius.pill }}
          >
            <IconLabel label="Quick track as guest" trailingIcon={ArrowRight} variant="callout" weight="semibold" color="textMuted" gap="xs" />
          </PressableScale>
          <LegalFooter />
        </>
      }
    >
      <StaggerItem index={2}>
        <SocialAuthButtons onSelect={social} dividerPlacement="below" label="or use email or phone" />
      </StaggerItem>
      <StaggerItem index={3}>
        <SegmentedControl
          options={[
            { value: 'email', label: 'Email' },
            { value: 'phone', label: 'Phone' },
          ]}
          value={mode}
          onChange={setMode}
          accessibilityLabel="Log in with"
        />
      </StaggerItem>
      {mode === 'email' ? (
        <Animated.View key="email" entering={entering(0, 'fade')} style={{ gap: spacing.lg }}>
          <View style={{ gap: spacing.md }}>
            <TextField
              control={control}
              name="email"
              label="Email"
              leftIcon={AtSign}
              placeholder="name@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => setFocus('password')}
            />
            <PasswordField control={control} name="password" label="Password" placeholder="Your password" autoComplete="current-password" returnKeyType="go" onSubmitEditing={() => submit()} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexShrink: 1 }}>
              <Controller control={control} name="remember" render={({ field }) => <Checkbox checked={field.value} onChange={field.onChange} label="Keep me signed in" />} />
            </View>
            <Button label="Forgot it?" variant="ghost" size="sm" fullWidth={false} onPress={() => router.push('/forgot-password')} />
          </View>
          <Button label="Log in" rightIcon={ArrowRight} onPress={() => submit()} />
        </Animated.View>
      ) : (
        <Animated.View key="phone" entering={entering(0, 'fade')} style={{ gap: spacing.lg }}>
          <PhoneField control={phone.control} name="phone" label="Mobile number" pickerTitle="Choose your country" returnKeyType="send" onSubmitEditing={phone.sendCode} />
          <Button label="Text me a code" rightIcon={ArrowRight} onPress={phone.sendCode} loading={phone.sending} />
        </Animated.View>
      )}
    </AuthLayout>
  );
}
