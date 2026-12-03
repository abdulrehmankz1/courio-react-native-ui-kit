import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Mail, User } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { AuthLayout, AuthPrompt, PasswordField, SocialAuthButtons, TextField } from '@/components';
import { Button, Checkbox, Text, toast, useTheme } from '@/design-system';
import { haptic, StaggerItem } from '@/motion';
import { EMAIL_MAX, FULL_NAME_MAX } from '@/services';
import { useProfileStore } from '@/store';

import { createAccount } from './api';
import { AuthBrand } from './components/AuthHero';
import { LegalFooter } from './components/LegalFooter';
import { signupSchema, type SignupValues } from './schemas';
import { useSocialSignIn } from './use-social-sign-in';

function TermsLabel() {
  const open = (doc: 'terms' | 'privacy') => router.push(doc === 'terms' ? '/legal/terms' : '/legal/privacy');
  return (
    <Text variant="subhead" color="textMuted">
      I agree to the{' '}
      <Text variant="subhead" weight="bold" color="primary" onPress={() => open('terms')} accessibilityRole="link">
        Terms of Service
      </Text>{' '}
      and{' '}
      <Text variant="subhead" weight="bold" color="primary" onPress={() => open('privacy')} accessibilityRole="link">
        Privacy Policy
      </Text>
    </Text>
  );
}

export function SignupScreen() {
  const { spacing } = useTheme();
  const social = useSocialSignIn();
  const updateProfile = useProfileStore((s) => s.updateProfile);
  const { control, handleSubmit, setFocus, formState } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', password: '', terms: false },
  });

  const submit = handleSubmit(
    async (values) => {
      try {
        const session = await createAccount(values);
        const [firstName = '', ...rest] = values.name.trim().split(/\s+/);
        updateProfile({ firstName, lastName: rest.join(' '), email: session.email ?? values.email });
        router.push({ pathname: '/verify-email', params: { email: session.email } });
      } catch (e) {
        toast.error('Couldn’t create your account', e instanceof Error ? e.message : undefined);
      }
    },
    () => haptic('error'),
  );

  return (
    <AuthLayout
      header={{ back: true }}
      brand={<AuthBrand />}
      heroHeight={72}
      title="Create your account"
      subtitle="Takes a minute. No card needed to start."
    >
      <StaggerItem index={2} style={{ gap: spacing.md }}>
        <TextField control={control} name="name" label="Full name" leftIcon={User} placeholder="As it appears on your ID" maxLength={FULL_NAME_MAX} autoComplete="name" textContentType="name" autoCapitalize="words" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => setFocus('email')} />
        <TextField
          control={control}
          name="email"
          label="Email"
          leftIcon={Mail}
          placeholder="name@example.com"
          keyboardType="email-address"
          maxLength={EMAIL_MAX}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => setFocus('password')}
        />
        <PasswordField control={control} name="password" label="Password" placeholder="At least 8 characters" autoComplete="new-password" textContentType="newPassword" showStrength returnKeyType="done" onSubmitEditing={() => !formState.isSubmitting && submit()} />
      </StaggerItem>
      <StaggerItem index={3}>
        <Controller
          control={control}
          name="terms"
          render={({ field, fieldState }) => (
            <>
              <Checkbox checked={field.value} onChange={field.onChange} label={<TermsLabel />} accessibilityLabel="I agree to the Terms of Service and Privacy Policy" error={!!fieldState.error} />
              {fieldState.error?.message ? (
                <Text variant="footnote" color="danger" accessibilityLiveRegion="polite">
                  {fieldState.error.message}
                </Text>
              ) : null}
            </>
          )}
        />
      </StaggerItem>
      <StaggerItem index={4} style={{ gap: spacing.xl }}>
        <Button label="Create account" onPress={() => submit()} loading={formState.isSubmitting} />
        <SocialAuthButtons label="Or sign up with" onSelect={social} disabled={formState.isSubmitting} />
        <AuthPrompt question="Already have an account?" action="Log in" onPress={() => router.replace('/login')} />
        <LegalFooter />
      </StaggerItem>
    </AuthLayout>
  );
}
