import { z } from 'zod';

import { cardNumberError, cvcError, detectCardScheme, expiryError, formatCardNumber } from '@/components';

export { cardNumberLength, cvcLength, detectCardScheme as detectNetwork, digitsOnly, formatCardNumber, formatExpiry, isExpiryValid, passesLuhn } from '@/components';

export function previewCardNumber(raw: string) {
  const network = detectCardScheme(raw);
  const mask = network === 'amex' ? '•••• •••••• •••••' : '•••• •••• •••• ••••';
  const typed = formatCardNumber(raw);
  return typed + mask.slice(typed.length);
}

export const cardSchema = z
  .object({
    number: z.string(),
    holder: z.string(),
    expiry: z.string(),
    cvc: z.string(),
  })
  .superRefine((card, ctx) => {
    const checks = [
      ['number', cardNumberError(card.number)],
      ['holder', card.holder.trim().length < 2 ? 'Enter the name on the card' : /\d/.test(card.holder) ? 'Names on cards don’t contain numbers' : undefined],
      ['expiry', expiryError(card.expiry)],
      ['cvc', cvcError(card.cvc, detectCardScheme(card.number))],
    ] as const;
    for (const [path, message] of checks) if (message) ctx.addIssue({ code: 'custom', path: [path], message });
  });


export type CardFormValues = z.infer<typeof cardSchema>;
