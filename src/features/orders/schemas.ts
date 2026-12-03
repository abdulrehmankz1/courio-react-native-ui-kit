import { z } from 'zod';

import { parseAmount } from '@/components';
import { formatMoney, type Money } from '@/services';

export const normalizeTrackingNumber = (raw: string) => {
  const digits = raw.replace(/[^0-9]/g, '');
  return digits ? `CR-${digits}` : raw.trim().toUpperCase();
};

export const trackingSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Enter the tracking number from your receipt or SMS')
    .regex(/^(CR)?[\s-]?\d{5}$/i, 'Tracking numbers look like CR-48213'),
});
export type TrackingValues = z.infer<typeof trackingSchema>;

export const instructionsSchema = z.object({
  preference: z.enum(['hand', 'door', 'concierge', 'neighbor']),
  gateCode: z
    .string()
    .trim()
    .max(10, 'Gate codes are 10 characters or fewer')
    .regex(/^[0-9A-Za-z#*]*$/, 'Use digits, letters, # or *'),
  note: z.string().max(200, 'Keep notes under 200 characters'),
  ringBell: z.boolean(),
  remember: z.boolean(),
});
export type InstructionsValues = z.infer<typeof instructionsSchema>;

// A claim can ask for at most what the order's cover pays out.
export const claimSchemaFor = (cover: Money) =>
  z
    .object({
      kind: z.enum(['damaged', 'lost', 'missing']),
      value: z
        .string()
        .trim()
        .min(1, 'Enter the value of the affected items')
        .refine((v) => parseAmount(v) > 0, 'Enter an amount above zero')
        .refine((v) => parseAmount(v) <= cover.amount, `Your cover pays up to ${formatMoney(cover, { decimals: false })}. For more, chat with support.`),
      description: z.string().trim().min(20, 'Describe what happened in at least 20 characters'),
      photos: z.number().int().min(0),
    })
    .refine((v) => v.kind === 'lost' || v.photos > 0, {
      path: ['photos'],
      message: 'Add at least one photo of the parcel or items',
    });
export type ClaimValues = z.infer<ReturnType<typeof claimSchemaFor>>;
