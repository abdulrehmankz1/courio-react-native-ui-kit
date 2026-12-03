import { DAY_MS, isCurrency, type Currency } from '@/services';

export type SuccessKind = 'topup' | 'withdraw' | 'request' | 'card' | 'plan';

export type SuccessParams = { kind?: SuccessKind; amount?: string; currency?: Currency; detail?: string; ref?: string; trial?: string };

// References handed to a success screen in this session; a link carrying any other reference is not a real transaction.
const issued = new Set<string>();

export function makeReference(prefix: string) {
  const ref = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
  issued.add(ref);
  return ref;
}

export const isIssuedReference = (ref: string | undefined) => !!ref && issued.has(ref);

export type ValidSuccess = { kind: SuccessKind; money?: { amount: number; currency: Currency }; detail: string; reference: string; trialDays: number };

// Returns null for anything that is not a receipt this session produced (deep links, stale or edited params).
export function parseSuccessParams(p: SuccessParams): ValidSuccess | null {
  const kind = p.kind ?? 'topup';
  if (!Object.hasOwn(SUCCESS_COPY, kind) || !isIssuedReference(p.ref)) return null;
  const trialDays = p.trial ? Number(p.trial) : 0;
  if (!Number.isFinite(trialDays) || trialDays < 0) return null;
  let money: ValidSuccess['money'];
  if (kind !== 'card') {
    const amount = Number(p.amount);
    if (!p.amount || !Number.isFinite(amount) || amount <= 0 || !isCurrency(p.currency ?? 'USD')) return null;
    money = { amount, currency: p.currency ?? 'USD' };
  }
  return { kind, money, detail: p.detail ?? '', reference: p.ref as string, trialDays };
}

type Copy = { title: string; message: string; primary: string; detailLabel: string };

export const SUCCESS_COPY: Record<SuccessKind, Copy> = {
  topup: { title: 'Wallet topped up', message: 'Your balance is ready to use on the next delivery.', primary: 'Back to wallet', detailLabel: 'Paid with' },
  withdraw: { title: 'Withdrawal on its way', message: 'Funds usually arrive in 1 to 2 business days.', primary: 'Back to wallet', detailLabel: 'Sent to' },
  request: { title: 'Request sent', message: 'We will let you know as soon as they pay.', primary: 'Back to wallet', detailLabel: 'Sent to' },
  card: { title: 'Card added', message: 'You can now use it for deliveries and top ups.', primary: 'Back to wallet', detailLabel: 'Card' },
  plan: { title: 'Welcome to Courio Plus', message: 'Zero service fees start with your next delivery.', primary: 'Start sending', detailLabel: 'Plan' },
};

export function successCopy(kind: SuccessKind, trial?: string): Copy {
  const copy = SUCCESS_COPY[kind];
  if (kind !== 'plan' || !trial) return copy;
  return { ...copy, title: 'Your free trial has started', message: `Nothing to pay today. Cancel any time in the next ${trial} days and you won’t be charged.` };
}

export const firstChargeDate = (trialDays: number, from = new Date()) => new Date(from.getTime() + trialDays * DAY_MS);
