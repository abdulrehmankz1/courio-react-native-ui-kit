import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { ScrollView } from 'react-native';

import { PasswordField, useFieldChain } from '@/components';
import { BottomSheet, Button, toast, useTheme } from '@/design-system';
import { delay } from '@/services';

import { changePasswordSchema, type ChangePasswordValues } from './schemas';

export type ChangePasswordSheetProps = { visible: boolean; onClose: () => void };

export function ChangePasswordSheet({ visible, onClose }: ChangePasswordSheetProps) {
  const { spacing } = useTheme();
  const { control, handleSubmit, reset, setFocus, formState } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current: '', next: '', confirm: '' },
    mode: 'onTouched',
  });

  // Typed passwords never survive closing the sheet.
  useEffect(() => {
    if (!visible) reset();
  }, [reset, visible]);

  const submit = handleSubmit(async () => {
    await delay(700);
    reset();
    onClose();
    toast.success('Password updated', 'Other devices will ask you to sign in again.');
  });

  const chain = useFieldChain(setFocus, ['current', 'next', 'confirm'], () => !formState.isSubmitting && submit());

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Change password" snapPoints={[600]} footer={<Button label="Update password" onPress={() => submit()} loading={formState.isSubmitting} />}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.lg, paddingBottom: spacing.lg }}>
        <PasswordField control={control} name="current" label="Current password" autoComplete="current-password" textContentType="password" {...chain('current')} />
        <PasswordField control={control} name="next" label="New password" autoComplete="new-password" textContentType="newPassword" showStrength {...chain('next')} />
        <PasswordField control={control} name="confirm" label="Repeat new password" autoComplete="new-password" textContentType="newPassword" {...chain('confirm')} />
      </ScrollView>
    </BottomSheet>
  );
}
