import { z } from 'zod';

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, 'Enter your current password'),
    next: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Z]/, 'Add an uppercase letter')
      .regex(/\d/, 'Add a number'),
    confirm: z.string().min(1, 'Repeat the new password'),
  })
  .refine((v) => v.next !== v.current, { message: 'Choose a password you have not used here', path: ['next'] })
  .refine((v) => v.next === v.confirm, { message: 'Passwords do not match', path: ['confirm'] });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
