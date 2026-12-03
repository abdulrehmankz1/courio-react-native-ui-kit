import { z } from 'zod';

export const digitsOnly = (value: string) => value.replace(/\D/g, '');

export const NAME_MAX = 40;
export const FULL_NAME_MAX = 60;
export const EMAIL_MAX = 254;
const EMAIL_LOCAL_MAX = 64;

// Letters (any script) plus the joiners real names use: spaces, apostrophes, hyphens and periods.
const NAME_PATTERN = /^[\p{L}\p{M}](?:[\p{L}\p{M}' .’-]*[\p{L}\p{M}.])?$/u;

export const personNameSchema = (label: string, max = NAME_MAX) =>
  z
    .string()
    .trim()
    .min(1, `Enter your ${label}`)
    .max(max, `Keep your ${label} under ${max + 1} characters`)
    .regex(NAME_PATTERN, `Use letters for your ${label}`);

export const fullNameSchema = personNameSchema('full name', FULL_NAME_MAX).refine((v) => v.length >= 2, 'Enter your full name');

export const emailSchema = (invalid = 'Enter a valid email, like name@example.com') =>
  z
    .string()
    .trim()
    .min(1, 'Enter your email address')
    .max(EMAIL_MAX, 'That email is too long')
    .refine((v) => v.split('@')[0].length <= EMAIL_LOCAL_MAX, 'The part before @ is too long')
    .pipe(z.email(invalid));
