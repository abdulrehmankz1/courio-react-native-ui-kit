import { Platform } from 'react-native';

import { delay, getPaymentMethods } from './api';
import { ServiceError } from './errors';
import * as fx from './fixtures';
import { roundTo } from './format';
import { nowIso } from './time';
import type { CardBrand, PaymentMethod, PaymentMethodType, Transaction, TransactionKind } from './types';

// Apple Pay exists only on iOS and Google Pay only on Android; everything else is cross-platform.
export const methodAvailableOn = (type: PaymentMethodType, os: string) => (type === 'apple_pay' ? os === 'ios' : type === 'google_pay' ? os === 'android' : true);

// The demo wallet is an in-memory ledger over the fixtures, so every screen reads the same balance, cards and history.
let nextId = 1;

const methodLabel = (id: string) => fx.paymentMethods.find((m) => m.id === id)?.label ?? 'Courio Wallet';

function record(kind: TransactionKind, title: string, subtitle: string, amount: number, direction: Transaction['direction'], reference: string, methodId?: string): Transaction {
  const tx: Transaction = { id: `tx_new_${nextId++}`, kind, title, subtitle, amount: { amount: roundTo(amount, fx.wallet.balance.currency), currency: fx.wallet.balance.currency }, direction, at: nowIso(), status: 'completed', methodId, reference };
  fx.transactions.unshift(tx);
  return tx;
}

export type WalletChange = { balance: number; transaction: Transaction };

export async function topUpWallet(amount: number, methodId: string, reference: string): Promise<WalletChange> {
  await delay(500);
  if (!(amount > 0)) throw new ServiceError('invalid', 'Enter an amount above zero');
  fx.wallet.balance.amount = roundTo(fx.wallet.balance.amount + amount, fx.wallet.balance.currency);
  return { balance: fx.wallet.balance.amount, transaction: record('topup', 'Top up', methodLabel(methodId), amount, 'in', reference, methodId) };
}

export async function withdrawFromWallet(amount: number, methodId: string, reference: string): Promise<WalletChange> {
  await delay(500);
  if (!(amount > 0)) throw new ServiceError('invalid', 'Enter an amount above zero');
  if (amount > fx.wallet.balance.amount + 0.001) throw new ServiceError('invalid', 'That is more than your balance');
  fx.wallet.balance.amount = roundTo(fx.wallet.balance.amount - amount, fx.wallet.balance.currency);
  return { balance: fx.wallet.balance.amount, transaction: record('withdrawal', 'Withdrawal', methodLabel(methodId), amount, 'out', reference, methodId) };
}

export type NewCard = { last4: string; brand: CardBrand; holder: string; expiry: string };

const BRAND_LABEL: Record<CardBrand, string> = { visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express' };

export async function addCard(card: NewCard): Promise<PaymentMethod> {
  await delay(500);
  const duplicate = fx.paymentMethods.find((m) => m.type === 'card' && m.last4 === card.last4 && m.expiry === card.expiry);
  if (duplicate) throw new ServiceError('invalid', `${duplicate.label} ending ${card.last4} is already saved`);
  const method: PaymentMethod = { id: `pm_card_new_${nextId++}`, type: 'card', label: BRAND_LABEL[card.brand], last4: card.last4, brand: card.brand, holder: card.holder.trim().toUpperCase(), expiry: card.expiry, isDefault: false };
  fx.paymentMethods.push(method);
  return { ...method };
}

export async function setDefaultMethod(id: string): Promise<PaymentMethod[]> {
  await delay(250);
  if (!fx.paymentMethods.some((m) => m.id === id)) throw new ServiceError('not_found', `Payment method ${id} was not found`);
  fx.paymentMethods.forEach((m) => (m.isDefault = m.id === id));
  return fx.paymentMethods.map((m) => ({ ...m }));
}

// Removing the default hands the flag to the wallet (or the first method left), so there is always one default.
export async function removeMethod(id: string): Promise<PaymentMethod[]> {
  await delay(250);
  const index = fx.paymentMethods.findIndex((m) => m.id === id);
  if (index < 0) throw new ServiceError('not_found', `Payment method ${id} was not found`);
  const [removed] = fx.paymentMethods.splice(index, 1);
  if (removed.isDefault && fx.paymentMethods.length) (fx.paymentMethods.find((m) => m.type === 'wallet') ?? fx.paymentMethods[0]).isDefault = true;
  return fx.paymentMethods.map((m) => ({ ...m }));
}

export async function redeemReward(id: string): Promise<number> {
  await delay(400);
  const reward = fx.rewards.rewards.find((r) => r.id === id);
  if (!reward) throw new ServiceError('not_found', `Reward ${id} was not found`);
  if (reward.cost > fx.rewards.points) throw new ServiceError('invalid', 'Not enough points for this reward');
  fx.rewards.points -= reward.cost;
  fx.wallet.points = fx.rewards.points;
  return fx.rewards.points;
}

// Payment methods the current platform can use (no Apple Pay on Android, no Google Pay on iOS).
export const getPaymentOptions = async (): Promise<PaymentMethod[]> => (await getPaymentMethods()).filter((m) => methodAvailableOn(m.type, Platform.OS));
