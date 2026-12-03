import { resetApiState } from './api';
import * as fx from './fixtures';

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

// Taken when the services load, before any screen can write to the mock backend.
const initial = clone({
  addresses: fx.addresses,
  contacts: fx.contacts,
  orders: fx.orders,
  transactions: fx.transactions,
  paymentMethods: fx.paymentMethods,
  templates: fx.templates,
  wallet: fx.wallet,
  points: fx.rewards.points,
});

const refill = <T,>(target: T[], source: readonly T[]) => {
  target.splice(0, target.length, ...clone(source));
};

// Restores the mock backend to its fixtures, so the next account on this device never sees the last one's records.
export function resetDemoData() {
  refill(fx.addresses, initial.addresses);
  refill(fx.contacts, initial.contacts);
  refill(fx.orders, initial.orders);
  refill(fx.transactions, initial.transactions);
  refill(fx.paymentMethods, initial.paymentMethods);
  refill(fx.templates, initial.templates);
  Object.assign(fx.wallet, clone(initial.wallet));
  fx.rewards.points = initial.points;
  resetApiState();
}
