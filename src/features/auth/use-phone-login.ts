import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';

import { toast } from '@/design-system';
import { haptic } from '@/motion';

import { requestOtp } from './api';
import { phoneLoginSchema, type PhoneValues } from './schemas';

export function usePhoneLogin() {
  const form = useForm<PhoneValues>({ resolver: zodResolver(phoneLoginSchema), mode: 'onTouched', defaultValues: { phone: '' } });
  const sendCode = form.handleSubmit(
    async ({ phone }) => {
      try {
        await requestOtp(phone);
        router.push({ pathname: '/otp', params: { phone } });
      } catch {
        toast.error('Couldn’t send the code', 'Check your connection and try again.');
      }
    },
    () => haptic('error'),
  );
  return { control: form.control, sending: form.formState.isSubmitting, sendCode: () => void sendCode() };
}
