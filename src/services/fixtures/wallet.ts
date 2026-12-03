import type { PaymentMethod, Plan, RewardTier, RewardsOverview, Transaction, Wallet } from '../types';
import { daysFromNow, eur, gbp, hoursFromNow, minutesFromNow, aed, usd } from './base';

export const wallet: Wallet = { balance: usd(1240.5), secondaryBalance: eur(312.4), points: 2840, cashbackThisMonth: usd(18.65) };

export const paymentMethods: PaymentMethod[] = [
  { id: 'pm_wallet', type: 'wallet', label: 'Courio Wallet', isDefault: true },
  { id: 'pm_card_visa', type: 'card', label: 'Visa Signature', last4: '4821', brand: 'visa', holder: 'LEILA HADDAD', expiry: '08/29', isDefault: false },
  { id: 'pm_card_master', type: 'card', label: 'Mastercard World', last4: '7306', brand: 'mastercard', holder: 'LEILA HADDAD', expiry: '03/28', isDefault: false },
  { id: 'pm_apple_pay', type: 'apple_pay', label: 'Apple Pay', isDefault: false },
  { id: 'pm_google_pay', type: 'google_pay', label: 'Google Pay', isDefault: false },
  { id: 'pm_paywallet', type: 'paywallet', label: 'PayWallet', holder: 'leila.haddad@example.com', isDefault: false },
  { id: 'pm_bank', type: 'bank', label: 'Hudson Savings · Checking', last4: '0417', holder: 'Leila Haddad', isDefault: false },
  { id: 'pm_cash', type: 'cash', label: 'Cash on delivery', isDefault: false },
];

export const transactions: Transaction[] = [
  { id: 'tx_01', kind: 'payment', title: 'Delivery CR-48213', subtitle: 'SoHo → Williamsburg', amount: usd(15.7), direction: 'out', at: minutesFromNow(-34), status: 'completed', methodId: 'pm_wallet', orderId: 'ord_48213', reference: 'CRP-9F21-4471' },
  { id: 'tx_02', kind: 'payment', title: 'Delivery CR-48190', subtitle: 'Awaiting courier match', amount: usd(23.4), direction: 'out', at: minutesFromNow(-3), status: 'pending', methodId: 'pm_apple_pay', orderId: 'ord_48190', reference: 'CRP-9F22-0190' },
  { id: 'tx_16', kind: 'payment', title: 'Delivery CR-48151', subtitle: 'SoHo → Williamsburg', amount: usd(18.45), direction: 'out', at: minutesFromNow(-150), status: 'completed', methodId: 'pm_card_visa', orderId: 'ord_48151', reference: 'CRP-9F18-8151' },
  { id: 'tx_03', kind: 'cashback', title: 'Cashback', subtitle: 'San Francisco delivery CR-47851', amount: usd(4.15), direction: 'in', at: hoursFromNow(-3), status: 'completed', orderId: 'ord_47851', reference: 'CRC-1180-7851' },
  { id: 'tx_04', kind: 'topup', title: 'Top up', subtitle: 'Apple Pay', amount: usd(150), direction: 'in', at: daysFromNow(-3), status: 'completed', methodId: 'pm_apple_pay', reference: 'CRT-5521-0083' },
  { id: 'tx_05', kind: 'tip', title: 'Tip for Aisha', subtitle: 'CR-47988', amount: usd(3), direction: 'out', at: daysFromNow(-2), status: 'completed', methodId: 'pm_wallet', orderId: 'ord_47988', reference: 'CRP-7741-7988' },
  { id: 'tx_06', kind: 'payment', title: 'Delivery CR-47988', subtitle: 'SoHo → Union Square', amount: usd(14.8), direction: 'out', at: daysFromNow(-2), status: 'completed', methodId: 'pm_paywallet', orderId: 'ord_47988', reference: 'CRP-7740-7988' },
  { id: 'tx_07', kind: 'payment', title: 'International CR-48102', subtitle: 'New York → London', amount: gbp(49.95), direction: 'out', at: daysFromNow(-6), status: 'completed', methodId: 'pm_card_master', orderId: 'ord_48102', reference: 'CRP-6602-8102' },
  { id: 'tx_08', kind: 'transfer', title: 'Sent to Samir Haddad', subtitle: 'Split: movers deposit', amount: usd(86.3), direction: 'out', at: daysFromNow(-7), status: 'completed', methodId: 'pm_wallet', reference: 'CRX-3310-0007' },
  { id: 'tx_09', kind: 'payment', title: 'Delivery CR-47851', subtitle: 'San Francisco → New York', amount: usd(101.55), direction: 'out', at: daysFromNow(-9), status: 'completed', methodId: 'pm_card_visa', orderId: 'ord_47851', reference: 'CRP-5512-7851' },
  { id: 'tx_10', kind: 'payment', title: 'International CR-47720', subtitle: 'New York → Dubai', amount: aed(195.25), direction: 'out', at: daysFromNow(-15), status: 'completed', methodId: 'pm_card_master', orderId: 'ord_47720', reference: 'CRP-4410-7720' },
  { id: 'tx_11', kind: 'payment', title: 'International CR-47655', subtitle: 'New York → Berlin', amount: eur(41.25), direction: 'out', at: daysFromNow(-16), status: 'completed', methodId: 'pm_google_pay', orderId: 'ord_47655', reference: 'CRP-4377-7655' },
  { id: 'tx_12', kind: 'refund', title: 'Refund CR-47604', subtitle: 'Ride cancelled', amount: usd(20), direction: 'in', at: daysFromNow(-18), status: 'completed', orderId: 'ord_47604', reference: 'CRR-2204-7604' },
  { id: 'tx_13', kind: 'withdrawal', title: 'Withdraw to bank', subtitle: 'Hudson Savings ·· 0417', amount: usd(250), direction: 'out', at: daysFromNow(-20), status: 'failed', methodId: 'pm_bank', reference: 'CRW-1907-0417' },
  { id: 'tx_14', kind: 'topup', title: 'Top up', subtitle: 'Visa ·· 4821', amount: usd(300), direction: 'in', at: daysFromNow(-21), status: 'completed', methodId: 'pm_card_visa', reference: 'CRT-1802-4821' },
  { id: 'tx_15', kind: 'refund', title: 'Refund CR-47410', subtitle: 'Truck booking cancelled', amount: usd(183.55), direction: 'in', at: daysFromNow(-31), status: 'completed', orderId: 'ord_47410', reference: 'CRR-0931-7410' },
];

export const rewardTiers: RewardTier[] = [
  { id: 'bronze', name: 'Bronze', minPoints: 0, perks: ['Points on every delivery'] },
  { id: 'silver', name: 'Silver', minPoints: 1500, perks: ['1.25× points', 'Free insurance up to {usd:150}'] },
  { id: 'gold', name: 'Gold', minPoints: 4000, perks: ['1.5× points', 'Priority support', 'Free scheduled pickups'] },
  { id: 'platinum', name: 'Platinum', minPoints: 9000, perks: ['2× points', 'Dedicated courier pool', 'Zero service fees'] },
];

export const rewards: RewardsOverview = {
  points: wallet.points,
  tier: rewardTiers[1],
  nextTier: rewardTiers[2],
  progress: (wallet.points - rewardTiers[1].minPoints) / (rewardTiers[2].minPoints - rewardTiers[1].minPoints),
  tiers: rewardTiers,
  rewards: [
    { id: 'rw_1', title: '{usd:5} off next delivery', description: 'Any same-city parcel.', cost: 600 },
    { id: 'rw_2', title: 'Free bike delivery', description: 'Up to 10 km, any time.', cost: 1100, expiresAt: daysFromNow(21) },
    { id: 'rw_3', title: '1 month Courio Plus', description: 'Priority couriers, no fees.', cost: 2400 },
    { id: 'rw_4', title: '{usd:25} moving credit', description: 'Truck or van bookings.', cost: 3200 },
  ],
};

export const plans: Plan[] = [
  { id: 'plan_basic', name: 'Basic', tagline: 'Pay as you send', monthly: usd(0), yearly: usd(0), perks: ['Standard couriers', 'Live tracking', 'Email support'], highlight: false },
  { id: 'plan_plus', name: 'Courio Plus', tagline: 'For people who send every week', monthly: usd(7.99), yearly: usd(76.68), perks: ['Zero service fees', 'Priority couriers', 'Free insurance up to {usd:300}', '2× reward points'], highlight: true },
  { id: 'plan_business', name: 'Business', tagline: 'Teams, invoices and bulk sends', monthly: usd(49), yearly: usd(470.4), perks: ['Bulk CSV uploads', 'Team roles', 'Monthly invoicing', 'Dedicated account manager'], highlight: false },
];
