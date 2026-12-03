import { z } from 'zod';

import { FALLBACK_COUNTRY, phoneSchema, type ContactInput } from '@/services';

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter the contact’s name'),
  city: z.string().trim().min(2, 'Enter the city'),
  phone: phoneSchema,
  favourite: z.boolean(),
});

export type ContactForm = z.infer<typeof contactSchema>;

export const emptyContactForm = (): ContactForm => ({ name: '', city: '', phone: '', favourite: false });

export const toContactInput = (v: ContactForm): ContactInput => ({ name: v.name.trim(), city: v.city.trim(), phone: v.phone, favourite: v.favourite });

export const CONTACT_PHONE_COUNTRY = FALLBACK_COUNTRY;
