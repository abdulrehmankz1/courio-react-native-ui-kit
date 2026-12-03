import * as fx from './fixtures';
import { ServiceError } from './errors';
import { moneyIn, roundTo } from './format';
import { localizeCopy } from './money-copy';
import { clockNow, MINUTE_MS, nowIso } from './time';
import type {
  Currency,
  Address, Achievement, AppNotification, BusinessOverview, ChatMessage, ChatThread, Contact, Country, Courier,
  EarningsPeriod, EarningsSummary, Faq, HistoryTrip, Locker, PayoutOverview, RatingSummary, RiderReview, RiderVehicle, Invoice, Language, Order, OrderFilter, ParcelTemplate, PaymentMethod, Plan,
  Promo, Quote, QuoteInput, RewardsOverview, RideRequest, RiderDocument, RiderOverview, SearchResults, ServiceItem,
  Shift, TeamMember, Tracking, Transaction, User, Vehicle, VehicleType, Wallet, Zone, PriceLine,
} from './types';

let seed = 7;
const jitter = () => {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
};

let latencyScale = 1;

// Dev aid: stretches every fixture delay so loading states can be inspected; 1 restores normal speed.
export const setServiceLatency = (scale: number) => {
  latencyScale = Math.max(0, scale);
};
export const getServiceLatency = () => latencyScale;

export const delay = (ms?: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, (ms ?? Math.round(450 + jitter() * 450)) * latencyScale));

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const respond = async <T,>(value: T, ms?: number): Promise<T> => {
  await delay(ms);
  return clone(value);
};

const required = <T,>(value: T | undefined, what: string, id: string): T => {
  if (value === undefined) throw new ServiceError('not_found', `${what} ${id} was not found`);
  return value;
};

const statusSets: Record<OrderFilter, readonly string[]> = {
  active: fx.ACTIVE_STATUSES,
  completed: fx.COMPLETED_STATUSES,
  cancelled: fx.CANCELLED_STATUSES,
};

const chatStore = new Map<string, ChatThread>(fx.chatThreads.map((t) => [t.id, clone(t)]));
const readNotifications = new Set<string>();

// Drops sent chat messages and read marks; resetDemoData() calls it on sign-out.
export function resetApiState() {
  chatStore.clear();
  fx.chatThreads.forEach((t) => chatStore.set(t.id, clone(t)));
  readNotifications.clear();
}

export const getCurrentUser = (): Promise<User> => respond(fx.currentUser);

export const getAddresses = (): Promise<Address[]> => respond(fx.addresses);

export const getAddress = async (id: string): Promise<Address> =>
  respond(required(fx.addresses.find((a) => a.id === id), 'Address', id));

export const getOrders = (filter?: OrderFilter): Promise<Order[]> =>
  respond(filter ? fx.orders.filter((o) => statusSets[filter].includes(o.status)) : fx.orders);

export const getOrder = async (id: string): Promise<Order> =>
  respond(required(fx.orders.find((o) => o.id === id || o.code === id), 'Order', id));

export const getActiveOrder = (): Promise<Order | null> =>
  respond(fx.orders.find((o) => o.id === fx.ACTIVE_ORDER_ID) ?? null);

export const getCourier = async (id: string): Promise<Courier> =>
  respond(required(fx.courierById(id), 'Courier', id));

export const getTracking = async (orderId: string): Promise<Tracking> => {
  const order = required(fx.orders.find((o) => o.id === orderId || o.code === orderId), 'Order', orderId);
  const courier = order.courierId ? fx.courierById(order.courierId) : undefined;
  const etaMinutes = Math.max(0, Math.round((Date.parse(order.eta) - clockNow()) / MINUTE_MS));
  return respond({ order, courier, progress: order.progress, etaMinutes, distanceLeftKm: Math.round(order.distanceKm * (1 - order.progress) * 10) / 10, riderStart: courier ? fx.riderStarts[order.id] : undefined });
};

export const getChat = async (threadId: string): Promise<ChatThread> =>
  respond(required(chatStore.get(threadId) ?? chatStore.get(`courier_${threadId}`), 'Chat', threadId));

export const sendChatMessage = async (threadId: string, text: string): Promise<ChatMessage> => {
  const thread = required(chatStore.get(threadId), 'Chat', threadId);
  const message: ChatMessage = { id: `msg_${Date.now()}`, threadId, from: 'me', text: text.trim(), at: nowIso(), status: 'sent' };
  if (!message.text) throw new ServiceError('invalid', 'Message is empty');
  thread.messages.push(message);
  return respond(message, 300);
};

export const getNotifications = (currency: Currency = 'USD'): Promise<AppNotification[]> =>
  respond(localizeCopy(fx.notifications, currency).map((n) => (readNotifications.has(n.id) ? { ...n, read: true } : n)));

export const markNotificationsRead = async (ids: string[]): Promise<void> => {
  ids.forEach((id) => readNotifications.add(id));
  await delay(200);
};

export const getPromos = (currency: Currency = 'USD'): Promise<Promo[]> => respond(localizeCopy(fx.promos, currency));

export const getPromo = async (id: string, currency: Currency = 'USD'): Promise<Promo> => respond(localizeCopy(required(fx.promos.find((p) => p.id === id), 'Promo', id), currency));

export const getWallet = (): Promise<Wallet> => respond(fx.wallet);

export const getTransactions = (): Promise<Transaction[]> => respond(fx.transactions);

export const getTransaction = async (id: string): Promise<Transaction> =>
  respond(required(fx.transactions.find((t) => t.id === id), 'Transaction', id));

export const getPaymentMethods = (): Promise<PaymentMethod[]> => respond(fx.paymentMethods);

export const getRewards = (currency: Currency = 'USD'): Promise<RewardsOverview> => respond(localizeCopy(fx.rewards, currency));

export const getPlans = (currency: Currency = 'USD'): Promise<Plan[]> => respond(localizeCopy(fx.plans, currency));

export const getBusinessOverview = (): Promise<BusinessOverview> => respond(fx.businessOverview);

export const getInvoices = (): Promise<Invoice[]> => respond(fx.invoices);

export const getTeam = (): Promise<TeamMember[]> => respond(fx.team);

export const getRiderOverview = (): Promise<RiderOverview> => respond(fx.riderOverview);

export const getRideRequest = (): Promise<RideRequest> => respond(fx.rideRequest);

// The next offer the rider has not delivered yet; cycles once all of them are done.
export const getNextRideRequest = (done: readonly string[] = []): Promise<RideRequest> => {
  const all = [fx.rideRequest, ...fx.nextRideRequests];
  const fresh = all.find((r) => !done.includes(r.id));
  return respond(fresh ?? all[done.length % all.length]);
};

export const getEarnings = (period: EarningsPeriod = 'weekly'): Promise<EarningsSummary> => respond(period === 'monthly' ? fx.monthlyEarnings : fx.earnings[period]);

// Booked shifts plus the open ones for the coming days, in calendar order.
export const getShiftWeek = (): Promise<Shift[]> =>
  respond([...fx.shifts, ...fx.upcomingShifts].sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)));

export const getRiderHistory = (): Promise<HistoryTrip[]> => respond(fx.riderHistory);

export const getRiderVehicles = (): Promise<RiderVehicle[]> => respond(fx.riderVehicles);

export const getRiderReviews = (): Promise<{ summary: RatingSummary; reviews: RiderReview[] }> => respond({ summary: fx.riderRatings, reviews: fx.riderReviews });

export const getPayoutOverview = (): Promise<PayoutOverview> => respond(fx.payoutOverview);

export const getLockers = (): Promise<Locker[]> => respond(fx.lockers);

export const getZones = (): Promise<Zone[]> => respond(fx.zones);

export const getRiderDocuments = (): Promise<RiderDocument[]> => respond(fx.riderDocuments);

export const getFaqs = (currency: Currency = 'USD'): Promise<Faq[]> => respond(localizeCopy(fx.faqs, currency));

export const getLanguages = (): Promise<Language[]> => respond(fx.languages, 250);

export const getCountries = (): Promise<Country[]> => respond(fx.countries, 250);

export const getServices = (): Promise<ServiceItem[]> => respond(fx.services);

export const getVehicles = (opts: { weightKg?: number; distanceKm?: number } = {}): Promise<Vehicle[]> => {
  const weight = opts.weightKg ?? 0;
  const factor = opts.distanceKm ? Math.max(0.6, opts.distanceKm / 8) : 1;
  return respond(
    fx.vehicles
      .filter((v) => v.capacityKg >= weight)
      .map((v) => ({ ...v, price: { ...v.price, amount: roundTo(v.price.amount * factor, v.price.currency) } })),
  );
};

// Larger vehicles take longer to dispatch and move slower in city traffic, so ETA grows with vehicle size.
const RATES: Record<VehicleType, { base: number; perKm: number; perKg: number; speedKmh: number; leadMin: number }> = {
  bike: { base: 4.5, perKm: 1.15, perKg: 0.2, speedKmh: 30, leadMin: 8 },
  car: { base: 7.9, perKm: 1.6, perKg: 0.12, speedKmh: 26, leadMin: 10 },
  van: { base: 24, perKm: 2.35, perKg: 0.05, speedKmh: 22, leadMin: 14 },
  truck: { base: 79, perKm: 3.4, perKg: 0.03, speedKmh: 18, leadMin: 20 },
};

// International parcels are priced by weight from one published base, the "from" price used in offers.
const INTL = { base: 18.4, perKm: 0.35, perKg: 6.5 };

const round2 = (n: number) => roundTo(n, 'USD');

export const COUPONS: Record<string, number> = { MOVE25: 0.25, HELLOCOURIO: 1, ABROAD12: 0.12, PLUS30: 0.1, LOCKER15: 0.15 };
// Most a code can take off one booking, in USD (HELLOCOURIO: the {usd:12} first delivery).
export const COUPON_CAPS_USD: Record<string, number> = { HELLOCOURIO: 12 };

// The amount a code takes off a subtotal, in the subtotal's currency, or 0 for an unknown code.
export function couponDiscount(code: string | undefined, subtotal: number, currency: Currency): number {
  const key = code?.trim().toUpperCase() ?? '';
  const pct = COUPONS[key];
  if (!pct) return 0;
  const cap = COUPON_CAPS_USD[key];
  return roundTo(Math.min(subtotal * pct, cap === undefined ? Infinity : moneyIn(cap, currency).amount), currency);
}

// Parcel protection, priced and capped in USD and converted with the quote currency.
export const PROTECTION = { priceUsd: 2.49, coverUsd: 500 };

export function computeQuote(input: QuoteInput): Quote {
  const r = RATES[input.vehicle];
  const intl = !!input.international;
  const currency = input.currency ?? 'USD';
  const m = (usdAmount: number) => moneyIn(usdAmount, currency);
  const base = intl ? INTL.base : r.base;
  const distance = round2(intl ? Math.min(input.distanceKm, 40) * INTL.perKm : input.distanceKm * r.perKm);
  const weight = round2(input.weightKg * (intl ? INTL.perKg : r.perKg));
  const service = round2((base + distance + weight) * 0.08);
  const lines: PriceLine[] = [
    { id: 'base', label: 'Base fare', amount: m(base), kind: 'base' },
    { id: 'distance', label: `Distance · ${input.distanceKm} km`, amount: m(distance), kind: 'fee' },
    { id: 'weight', label: `Weight · ${input.weightKg} kg`, amount: m(weight), kind: 'fee' },
    { id: 'service', label: 'Service fee', amount: m(service), kind: 'fee' },
  ];
  if (input.express) lines.push({ id: 'express', label: 'Express priority', amount: m(round2(base * 0.5)), kind: 'fee' });
  if (input.insurance) lines.push({ id: 'insurance', label: 'Parcel insurance', amount: m(PROTECTION.priceUsd), kind: 'insurance' });
  const subtotal = lines.reduce((t, l) => t + l.amount.amount, 0);
  const off = couponDiscount(input.coupon, subtotal, currency);
  if (off) lines.push({ id: 'discount', label: `Promo ${input.coupon?.trim().toUpperCase()}`, amount: { amount: -off, currency }, kind: 'discount' });
  const total = roundTo(lines.reduce((t, l) => t + l.amount.amount, 0), currency);
  const etaMin = intl ? 4320 : Math.round(r.leadMin + (input.distanceKm / r.speedKmh) * 60);
  return { lines, total: { amount: total, currency }, etaMin };
}

export const quote = (input: QuoteInput): Promise<Quote> => respond(computeQuote(input), 500);

export const applyCoupon = async (code: string): Promise<{ code: string; percent: number }> => {
  await delay(600);
  const percent = COUPONS[code.trim().toUpperCase()];
  if (!percent) throw new ServiceError('invalid', 'This code is not valid or has expired');
  return { code: code.trim().toUpperCase(), percent };
};

export const getAchievements = (): Promise<Achievement[]> => respond(fx.achievements);

export const getContacts = (): Promise<Contact[]> =>
  respond([...fx.contacts].sort((a, b) => a.name.localeCompare(b.name)));

export const getTemplates = (): Promise<ParcelTemplate[]> => respond(fx.templates);

// In-memory like the other mock writes; newest template first.
export const saveTemplate = async (input: Omit<ParcelTemplate, 'id' | 'usedCount'>): Promise<ParcelTemplate> => {
  const name = input.name.trim();
  if (!name) throw new ServiceError('invalid', 'Give the template a name');
  const template: ParcelTemplate = { ...clone(input), name, id: `tpl_${Date.now()}`, usedCount: 0 };
  fx.templates.unshift(template);
  return respond(template, 400);
};

export const searchAll = async (query: string): Promise<SearchResults> => {
  const q = query.trim().toLowerCase();
  const has = (...fields: (string | undefined)[]) => fields.some((f) => f?.toLowerCase().includes(q));
  if (!q) return respond({ orders: [], addresses: [], contacts: [], faqs: [], services: [] }, 200);
  return respond({
    orders: fx.orders.filter((o) => has(o.code, o.package.description, o.drop.city, o.drop.area, o.recipient.name)),
    addresses: fx.addresses.filter((a) => has(a.label, a.line1, a.area, a.city)),
    contacts: fx.contacts.filter((c) => has(c.name, c.city)),
    faqs: localizeCopy(fx.faqs, 'USD').filter((f) => has(f.question, f.category)),
    services: fx.services.filter((s) => has(s.title, s.subtitle)),
  }, 350);
};
