import { z } from 'zod';

import { emailSchema, fullNameSchema, personNameSchema, phoneSchema } from '@/services';

export type PasswordRule = { id: 'length' | 'case' | 'number' | 'symbol'; label: string; test: (pw: string) => boolean; required: boolean };

export const passwordRules: readonly PasswordRule[] = [
  { id: 'length', label: 'At least 8 characters', test: (pw) => pw.length >= 8, required: true },
  { id: 'case', label: 'Upper and lower case letters', test: (pw) => /[a-z]/.test(pw) && /[A-Z]/.test(pw), required: true },
  { id: 'number', label: 'At least one number', test: (pw) => /\d/.test(pw), required: true },
  { id: 'symbol', label: 'A symbol, like ! or # (recommended)', test: (pw) => /[^A-Za-z0-9]/.test(pw), required: false },
];

const email = emailSchema();

const newPassword = z.string().superRefine((pw, ctx) => {
  const missing = passwordRules.find((r) => r.required && !r.test(pw));
  if (missing) ctx.addIssue({ code: 'custom', message: `Password needs: ${missing.label.toLowerCase()}` });
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').min(8, 'Passwords are at least 8 characters'),
  remember: z.boolean(),
});

export const signupSchema = z.object({
  name: fullNameSchema,
  email,
  password: newPassword,
  terms: z.boolean().refine((v) => v, 'Accept the terms to create your account'),
});

export const forgotSchema = z.object({ email });

export const resetSchema = z
  .object({ password: newPassword, confirm: z.string().min(1, 'Repeat your new password') })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Passwords don’t match' });

export const phoneLoginSchema = z.object({ phone: phoneSchema });

export const profileSetupSchema = z.object({
  firstName: personNameSchema('first name'),
  lastName: personNameSchema('last name'),
  avatar: z.number().int().min(0),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type SignupValues = z.infer<typeof signupSchema>;
export type ForgotValues = z.infer<typeof forgotSchema>;
export type ResetValues = z.infer<typeof resetSchema>;
export type PhoneValues = z.infer<typeof phoneLoginSchema>;
export type ProfileSetupValues = z.infer<typeof profileSetupSchema>;
