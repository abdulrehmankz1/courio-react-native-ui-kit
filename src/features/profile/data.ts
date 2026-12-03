
export type ChangeKind = 'new' | 'improved' | 'fixed';

export type Release = { version: string; date: string; title: string; summary: string; changes: { kind: ChangeKind; text: string }[] };

export const releases: readonly Release[] = [
  {
    version: '1.0.0',
    date: '2026-11-26T12:00:00-05:00',
    title: 'Courio 1.0',
    summary: 'Send, track and ride, with a look you can make your own.',
    changes: [
      { kind: 'improved', text: 'Courier ETA refreshes every 5 seconds.' },
      { kind: 'new', text: 'Pay in 12 currencies, including AED and JPY.' },
      { kind: 'new', text: 'Four color themes that restyle every screen instantly.' },
      { kind: 'new', text: 'Rider mode with live requests, earnings and shifts.' },
      { kind: 'new', text: 'Live Activity style pill for active deliveries.' },
      { kind: 'improved', text: 'Reduced-motion mode swaps springs for quick fades.' },
      { kind: 'fixed', text: 'Security fixes for saved cards.' },
    ],
  },
  {
    version: '0.9.0',
    date: '2026-10-14T12:00:00-05:00',
    title: 'Wallet and rewards',
    summary: 'One place for cards, credit and points.',
    changes: [
      { kind: 'new', text: 'Courio Wallet with multicurrency balances.' },
      { kind: 'new', text: 'Rewards tiers with free delivery perks.' },
      { kind: 'improved', text: 'Faster checkout with a saved default method.' },
      { kind: 'fixed', text: 'Receipts now show the exact tax per line.' },
    ],
  },
  {
    version: '0.8.0',
    date: '2026-08-29T12:00:00-05:00',
    title: 'International parcels',
    summary: 'Send beyond your city with duties shown upfront.',
    changes: [
      { kind: 'new', text: 'Customs declaration with duty estimates.' },
      { kind: 'improved', text: 'Pickup points now show opening hours.' },
      { kind: 'fixed', text: 'Address search no longer drops apartment numbers.' },
    ],
  },
];

export const feedbackCategories = ['Delivery', 'Tracking', 'Payments', 'Design', 'Something broke', 'Idea'] as const;

// Referral reward copy token; it renders in the reader's currency.
export const REFERRAL_REWARD = '{usd:10}';

export const referralSteps = [
  { id: 'share', title: 'Share your code', detail: 'Send it to a friend who has not used Courio.' },
  { id: 'send', title: 'They send a parcel', detail: 'Their first delivery over {usd:10} unlocks the reward.' },
  { id: 'reward', title: 'You both save', detail: 'Credit lands in both wallets within a day.' },
] as const;
