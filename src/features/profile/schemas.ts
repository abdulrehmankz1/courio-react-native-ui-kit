import { z } from 'zod';

import { emailSchema, personNameSchema, phoneSchema } from '@/services';

export const profileSchema = z.object({
  firstName: personNameSchema('first name'),
  lastName: personNameSchema('last name'),
  email: emailSchema('Enter a valid email address'),
  phone: phoneSchema,
  city: z.string().trim().min(2, 'Enter your city'),
});

export type ProfileValues = z.infer<typeof profileSchema>;
