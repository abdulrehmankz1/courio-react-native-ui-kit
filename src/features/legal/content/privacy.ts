import { APP_LINKS } from '@/components';

import { list, p, type LegalDocument } from './types';

export const privacyPolicy: LegalDocument = {
  id: 'privacy',
  title: 'Privacy Policy',
  version: '1.0',
  lastUpdated: '1 December 2026',
  summary: 'What Courio collects to move your parcels, why, who sees it, how long we keep it, and the rights you have over it.',
  sections: [
    {
      id: 'who-we-are',
      heading: '1. Who we are',
      blocks: [
        p('This policy explains how Courio ("we", "us") handles personal data when you use the Courio app and related services to send, receive or deliver parcels.'),
        p('For the purposes of the EU and UK General Data Protection Regulation (GDPR and UK GDPR), Courio is the controller of the personal data described here. Replace this paragraph with your registered company name, address and, where required, your EU or UK representative.'),
      ],
    },
    {
      id: 'data-we-collect',
      heading: '2. Data we collect',
      blocks: [
        p('We collect only what we need to run deliveries:'),
        list(
          'Account data: your name, email address, phone number, password hash, profile photo and account type (customer, business or rider).',
          'Location data: pickup and drop-off addresses you enter, and your device location while a delivery is active or while you are online as a rider.',
          'Order data: parcel details, recipients, delivery instructions, proof-of-delivery photos and signatures, ratings, tips and messages with couriers.',
          'Payment data: the payment method you choose and transaction history. Card numbers are handled by our payment processor; we only keep the last four digits.',
          'Device and usage data: app version, device model, operating system, crash reports and, if you allow it, anonymous usage analytics.',
          'Rider data: identity documents, driving licence, vehicle details and payout account, collected only if you apply to deliver.',
        ),
      ],
    },
    {
      id: 'how-we-use',
      heading: '3. How we use your data',
      blocks: [
        list(
          'To provide the service: quote prices, match couriers, show live tracking and confirm delivery (performance of a contract).',
          'To take payments, issue receipts and handle refunds and claims (contract and legal obligation).',
          'To keep the platform safe: verify riders, prevent fraud and investigate reports (legitimate interests and legal obligation).',
          'To support you when you contact us (contract and legitimate interests).',
          'To improve the app with crash reports and analytics, and to send offers, only where you have agreed (consent, which you can withdraw at any time).',
        ),
      ],
    },
    {
      id: 'sharing',
      heading: '4. Who we share it with',
      blocks: [
        p('We never sell your personal data. We share it only as follows:'),
        list(
          'With the courier handling your order: the names, addresses, phone numbers and instructions needed to complete it.',
          'With recipients: courier name, vehicle and live location during the delivery you sent them.',
          'With service providers that process data on our behalf, such as hosting, maps, payments, messaging and customer support, under written contracts.',
          'With authorities when the law requires it, or to protect the safety of riders, customers or the public.',
          'With a buyer or successor if Courio is involved in a merger or acquisition, under this same policy.',
        ),
        p('When data moves outside the EEA or UK we rely on adequacy decisions or Standard Contractual Clauses.'),
      ],
    },
    {
      id: 'retention',
      heading: '5. How long we keep it',
      blocks: [
        list(
          'Account data: while your account is open, and erased within 30 days after you delete it.',
          'Order and payment records: up to 7 years, where tax and accounting law requires it.',
          'Live location: kept for 30 days for support and safety, then aggregated or deleted.',
          'Rider verification documents: for as long as you deliver with us, plus any period the law requires.',
        ),
      ],
    },
    {
      id: 'your-rights',
      heading: '6. Your rights',
      blocks: [
        p('Depending on where you live, you may have the right to:'),
        list(
          'Access the personal data we hold about you and get a copy (Settings > Privacy and data > Download my data).',
          'Correct inaccurate data, or delete your account and data (Settings > Delete account).',
          'Object to or restrict some processing, and withdraw consent at any time.',
          'Receive your data in a portable format.',
          'EU and UK: lodge a complaint with your local data protection authority or the UK Information Commissioner’s Office.',
          'California (CCPA/CPRA): know what we collect, delete it, correct it, and opt out of sale or sharing. We do not sell or share personal information for cross-context behavioural advertising, and we will not discriminate against you for using these rights.',
        ),
        p('We answer requests within one month (GDPR) or 45 days (CCPA), and may ask you to confirm your identity first.'),
      ],
    },
    {
      id: 'security',
      heading: '7. Security',
      blocks: [p('We encrypt data in transit and at rest, limit staff access to what their role requires, and store secrets such as your app PIN only on your device, in its secure storage (browser storage on the web). No system is perfectly secure; tell us at once if you think your account has been compromised.')],
    },
    {
      id: 'children',
      heading: '8. Children',
      blocks: [p('Courio is not meant for children. You must be at least 16 to use the app (18 to deliver as a rider). We do not knowingly collect data from children; if you believe a child has given us data, contact us and we will delete it.')],
    },
    {
      id: 'changes',
      heading: '9. Changes to this policy',
      blocks: [p('We will post any changes here and update the date at the top. If a change materially affects your rights we will tell you in the app before it takes effect.')],
    },
    {
      id: 'contact',
      heading: '10. Contact us',
      blocks: [p(`Questions or requests about your data: ${APP_LINKS.supportEmail}. Replace this with your data protection officer or privacy contact.`)],
    },
  ],
};
