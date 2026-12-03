import { Controller, type FieldValues } from 'react-hook-form';

import { isValidPhone } from '@/services';

import type { FieldProps } from '../TextField';
import { PhoneInput, type PhoneInputProps } from './PhoneInput';

export type PhoneFieldProps<T extends FieldValues> = FieldProps<T> &
  Omit<PhoneInputProps, 'value' | 'onChange' | 'error'> & {
    // Shown after blur when the number is incomplete or invalid.
    invalidMessage?: string;
  };

export function PhoneField<T extends FieldValues>({ control, name, onBlur: onBlurProp, invalidMessage = 'Enter a valid phone number for the selected country', ...input }: PhoneFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur, ref }, fieldState: { error, isTouched } }) => {
        const text = typeof value === 'string' ? value : '';
        const blurError = isTouched && text !== '' && !isValidPhone(text) ? invalidMessage : undefined;
        return (
          <PhoneInput
            {...input}
            ref={ref}
            value={text}
            onChange={onChange}
            onBlur={(e) => {
              onBlur();
              onBlurProp?.(e);
            }}
            error={error?.message ?? blurError}
          />
        );
      }}
    />
  );
}
