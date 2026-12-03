import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm, useWatch } from 'react-hook-form';

import { PasswordField } from '@/components';
import { Button, Card, toast, useTheme } from '@/design-system';
import { haptic, StaggerItem } from '@/motion';

import { resetPassword } from './api';
import { FlowScreen } from './components/FlowScreen';
import { PasswordRules } from './components/PasswordRules';
import { passwordRules, resetSchema, type ResetValues } from './schemas';

export function ResetPasswordScreen() {
  const { spacing } = useTheme();
  const { control, handleSubmit, setFocus, formState } = useForm<ResetValues>({ resolver: zodResolver(resetSchema), mode: 'onTouched', defaultValues: { password: '', confirm: '' } });
  const password = useWatch({ control, name: 'password' });

  const submit = handleSubmit(
    async ({ password: pw }) => {
      try {
        await resetPassword(pw);
        haptic('success');
        toast.success('Password updated', 'Log in with your new password.');
        router.replace('/login');
      } catch (e) {
        toast.error('Couldn’t update password', e instanceof Error ? e.message : undefined);
      }
    },
    () => haptic('error'),
  );

  const ready = passwordRules.every((r) => !r.required || r.test(password));

  return (
    <FlowScreen
      title="Choose a new password"
      subtitle="Use something you haven’t used on Courio before."
      actions={<Button label="Update password" onPress={() => submit()} loading={formState.isSubmitting} disabled={!ready} />}
    >
      <StaggerItem index={2} style={{ gap: spacing.md }}>
        <PasswordField control={control} name="password" label="New password" placeholder="At least 8 characters" autoComplete="new-password" textContentType="newPassword" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => setFocus('confirm')} />
        <PasswordField control={control} name="confirm" label="Confirm password" placeholder="Type it again" autoComplete="new-password" textContentType="newPassword" returnKeyType="done" onSubmitEditing={() => !formState.isSubmitting && submit()} />
      </StaggerItem>
      <StaggerItem index={3}>
        <Card variant="filled" padding="lg">
          <PasswordRules password={password} />
        </Card>
      </StaggerItem>
    </FlowScreen>
  );
}
