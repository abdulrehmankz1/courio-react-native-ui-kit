import { APP_LINKS } from '@/components';

import { list, p, type LegalDocument } from './types';

export const termsOfService: LegalDocument = {
  id: 'terms',
  title: 'Terms of Service',
  version: '1.0',
  lastUpdated: '1 December 2026',
  summary: 'The rules for booking, paying for and delivering parcels with Courio.',
  sections: [
    {
      id: 'agreement',
      heading: '1. Agreement',
      blocks: [p('By creating an account or using Courio you agree to these terms and to our Privacy Policy. If you use Courio for a business, you confirm you can accept these terms on its behalf.')],
    },
    {
      id: 'accounts',
      heading: '2. Your account',
      blocks: [
        list(
          'You must be at least 16 to send parcels and 18 to deliver as a rider.',
          'Keep your details accurate and your password, PIN and devices secure. You are responsible for activity on your account.',
          'We may suspend accounts used for fraud, abuse or anything that breaks these terms.',
        ),
      ],
    },
    {
      id: 'deliveries',
      heading: '3. Booking deliveries',
      blocks: [
        p('A booking is confirmed when a courier accepts it. Prices shown at checkout include the fees we know about at that time; waiting time, extra stops or changes you request may add to the price.'),
        list(
          'Describe the parcel honestly and package it safely.',
          'Do not send prohibited items, including weapons, illegal drugs, hazardous materials, live animals, cash or anything the law forbids. Couriers may refuse a parcel they believe breaks these rules.',
          'Make sure someone can receive the parcel, or give clear safe-place instructions.',
        ),
      ],
    },
    {
      id: 'payments',
      heading: '4. Payments, cancellations and refunds',
      blocks: [
        list(
          'You authorise us to charge your chosen payment method when a courier is assigned.',
          'You can cancel for free until a courier is assigned; after that a cancellation fee may apply.',
          'Refunds go back to the original payment method within the time that method needs, usually 5 to 10 business days.',
          'Tips go in full to the courier.',
        ),
      ],
    },
    {
      id: 'riders',
      heading: '5. Riders',
      blocks: [p('Riders are independent contractors unless local law says otherwise. Riders must hold the licences, insurance and documents their area requires, follow traffic law and treat customers with respect. Separate rider terms may apply.')],
    },
    {
      id: 'liability',
      heading: '6. Loss, damage and liability',
      blocks: [
        p('Parcels are covered up to the declared value or the limit of your plan, whichever is lower. File a claim within 14 days of delivery from the order screen.'),
        p('To the extent the law allows, we are not liable for indirect or consequential losses. Nothing in these terms limits liability that cannot be limited by law, including for death or personal injury caused by negligence, or your statutory rights as a consumer.'),
      ],
    },
    {
      id: 'acceptable-use',
      heading: '7. Acceptable use',
      blocks: [list('Do not misuse the app, reverse engineer it, scrape it or interfere with its security.', 'Do not harass couriers, recipients or our staff.', 'Do not post unlawful, misleading or offensive content in chats, ratings or reports.')],
    },
    {
      id: 'ending',
      heading: '8. Ending the agreement',
      blocks: [p('You can delete your account at any time from Settings. We may end or suspend access if you seriously or repeatedly break these terms, with notice where the law requires it.')],
    },
    {
      id: 'changes',
      heading: '9. Changes',
      blocks: [p('We may update these terms. We will show the new version in the app and, for material changes, notify you before they apply. Continuing to use Courio after that means you accept the new terms.')],
    },
    {
      id: 'law',
      heading: '10. Governing law and disputes',
      blocks: [p('Replace this section with the governing law and courts for your company. Consumers keep the protection of the mandatory laws of the country where they live, and may use their local courts.')],
    },
    {
      id: 'contact',
      heading: '11. Contact',
      blocks: [p(`Questions about these terms: ${APP_LINKS.supportEmail}.`)],
    },
  ],
};
