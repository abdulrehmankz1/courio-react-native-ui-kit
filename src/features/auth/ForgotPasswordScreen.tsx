import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ResendTimer, TextField } from '@/components';
import { Button, goBack, Text, toast } from '@/design-system';
import { haptic, StaggerItem } from '@/motion';

import { sendPasswordReset } from './api';
import { Envelope } from './components/Envelope';
import { FlowScreen } from './components/FlowScreen';
import { forgotSchema, type ForgotValues } from './schemas';

export function ForgotPasswordScreen() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema), mode: 'onTouched', defaultValues: { email: '' } });

  const submit = handleSubmit(
    async ({ email }) => {
      try {
        const res = await sendPasswordReset(email);
        haptic('success');
        setSentTo(res.email);
      } catch {
        toast.error('Couldn’t send the email', 'Check your connection and try again.');
      }
    },
    () => haptic('error'),
  );

  const resend = async (email: string) => {
    await sendPasswordReset(email);
    toast.success('Email sent again', 'It can take a minute to arrive.');
  };

  if (sentTo)
    return (
      <FlowScreen
        key="sent"
        art={<Envelope open={false} width={180} accessibilityLabel="A sealed envelope on its way" />}
        title="Check your inbox"
        subtitle={
          <>
            We sent a reset link to <Text variant="bodyStrong">{sentTo}</Text>. It expires in 30 minutes.
          </>
        }
        actions={
          <>
            <Button label="Open reset link" onPress={() => router.push('/reset-password')} accessibilityHint="Demo: opens the screen the email link leads to" />
            <Button label="Back to log in" variant="ghost" onPress={() => router.replace('/login')} />
          </>
        }
      >
        <ResendTimer label="Resend email" seconds={45} onResend={() => resend(sentTo)} />
      </FlowScreen>
    );

  return (
    <FlowScreen
      art={<Envelope open animateOnMount={false} width={180} accessibilityLabel="An envelope with a letter ready to send" />}
      title="Reset your password"
      subtitle="Enter the email on your account and we’ll send a secure link to set a new one."
      actions={
        <>
          <Button label="Send reset link" onPress={() => submit()} loading={formState.isSubmitting} />
          <Button label="Back to log in" variant="ghost" onPress={goBack} />
        </>
      }
    >
      <StaggerItem index={2}>
        <TextField
          control={control}
          name="email"
          label="Email"
          leftIcon={Mail}
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="send"
          onSubmitEditing={() => !formState.isSubmitting && submit()}
        />
      </StaggerItem>
    </FlowScreen>
  );
}
