export type Currency = 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD' | 'JPY' | 'CAD' | 'AUD' | 'PKR';

export type Money = { amount: number; currency: Currency };

export type ISODate = string;

export type ServiceType = 'courier' | 'ride' | 'car' | 'truck' | 'moving' | 'international' | 'send';

export type VehicleType = 'bike' | 'car' | 'van' | 'truck';

export type AccountType = 'personal' | 'business' | 'rider';

export type User = {
  id: string;
  name: string;
  firstName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  initials: string;
  city: string;
  accountType: AccountType;
  memberSince: ISODate;
  plan: 'free' | 'plus' | 'business';
  verified: boolean;
  referralCode: string;
};

export type AddressKind = 'home' | 'work' | 'other';

export type Address = {
  id: string;
  label: string;
  line1: string;
  area: string;
  city: string;
  country: string;
  postcode?: string;
  lat: number;
  lng: number;
  contactName: string;
  phone: string;
  isDefault: boolean;
  kind: AddressKind;
};

export type OrderStatus =
  | 'draft'
  | 'scheduled'
  | 'finding'
  | 'assigned'
  | 'picked_up'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type OrderFilter = 'active' | 'completed' | 'cancelled';

export type PackageSize = 'S' | 'M' | 'L' | 'XL';

export type PackageInfo = {
  size: PackageSize;
  weightKg: number;
  description: string;
  fragile: boolean;
};

export type Recipient = { name: string; phone: string; note?: string };

export type PriceLine = { id: string; label: string; amount: Money; kind?: 'base' | 'fee' | 'discount' | 'tax' | 'insurance' };

export type TrackingEvent = {
  id: string;
  status: OrderStatus;
  title: string;
  description: string;
  at: ISODate;
  location: string;
  done: boolean;
};

export type Order = {
  id: string;
  code: string;
  status: OrderStatus;
  service: ServiceType;
  vehicle: VehicleType;
  pickup: Address;
  drop: Address;
  recipient: Recipient;
  package: PackageInfo;
  priceLines: PriceLine[];
  total: Money;
  createdAt: ISODate;
  eta: ISODate;
  courierId?: string;
  progress: number;
  distanceKm: number;
  timeline: TrackingEvent[];
  paymentMethodId: string;
  international?: boolean;
  rating?: number;
  cancelReason?: string;
};

export type Courier = {
  id: string;
  name: string;
  avatarUrl?: string;
  initials: string;
  rating: number;
  trips: number;
  vehicle: VehicleType;
  vehicleName: string;
  vehicleModel?: string;
  vehicleColor?: string;
  plate: string;
  phone: string;
  verified?: boolean;
  languages: string[];
  joinedAt: ISODate;
  city: string;
};

export type RiderStart = { label: string; startedAt: ISODate };

export type Tracking = {
  order: Order;
  courier?: Courier;
  progress: number;
  etaMinutes: number;
  distanceLeftKm: number;
  riderStart?: RiderStart;
};

export type MessageAuthor = 'me' | 'courier' | 'support';

export type ChatAttachment = { kind: 'photo'; caption: string };

export type ChatMessage = {
  id: string;
  threadId: string;
  from: MessageAuthor;
  text: string;
  at: ISODate;
  status: 'sending' | 'sent' | 'delivered' | 'read';
  attachment?: ChatAttachment;
};

export type ChatThread = {
  id: string;
  title: string;
  subtitle: string;
  participant: 'courier' | 'support';
  courierId?: string;
  orderId?: string;
  quickReplies: string[];
  messages: ChatMessage[];
};

export type NotificationKind = 'order' | 'promo' | 'wallet' | 'system' | 'rider';

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  at: ISODate;
  read: boolean;
  orderId?: string;
};

export type PromoTone = 'primary' | 'peach' | 'ink' | 'success';

export type Promo = {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  discountLabel: string;
  validUntil: ISODate;
  tone: PromoTone;
  terms: string[];
  service?: ServiceType;
};

export type TransactionKind = 'topup' | 'payment' | 'refund' | 'withdrawal' | 'tip' | 'cashback' | 'transfer';

export type Transaction = {
  id: string;
  kind: TransactionKind;
  title: string;
  subtitle: string;
  amount: Money;
  direction: 'in' | 'out';
  at: ISODate;
  status: 'completed' | 'pending' | 'failed';
  methodId?: string;
  orderId?: string;
  reference: string;
};

export type PaymentMethodType = 'card' | 'apple_pay' | 'google_pay' | 'paywallet' | 'bank' | 'wallet' | 'cash';

export type CardBrand = 'visa' | 'mastercard' | 'amex';

export type PaymentMethod = {
  id: string;
  type: PaymentMethodType;
  label: string;
  last4?: string;
  brand?: CardBrand;
  holder?: string;
  expiry?: string;
  isDefault: boolean;
};

export type Wallet = { balance: Money; secondaryBalance: Money; points: number; cashbackThisMonth: Money };

export type RewardTier = {
  id: 'bronze' | 'silver' | 'gold' | 'platinum';
  name: string;
  minPoints: number;
  perks: string[];
};

export type Reward = {
  id: string;
  title: string;
  description: string;
  cost: number;
  expiresAt?: ISODate;
};

export type RewardsOverview = {
  points: number;
  tier: RewardTier;
  nextTier?: RewardTier;
  progress: number;
  tiers: RewardTier[];
  rewards: Reward[];
};

export type Plan = {
  id: string;
  name: string;
  tagline: string;
  monthly: Money;
  yearly: Money;
  perks: string[];
  highlight: boolean;
};

export type SeriesPoint = { label: string; value: number };

export type BusinessOverview = {
  companyName: string;
  shipmentsThisMonth: number;
  shipmentsDelta: number;
  onTimeRate: number;
  spend: Money;
  avgCost: Money;
  activeShipments: number;
  weekly: SeriesPoint[];
  topDestinations: { city: string; count: number }[];
};

export type Invoice = {
  id: string;
  number: string;
  period: string;
  issuedAt: ISODate;
  dueAt: ISODate;
  amount: Money;
  status: 'paid' | 'due' | 'overdue';
  shipments: number;
};

export type TeamRole = 'owner' | 'admin' | 'dispatcher' | 'viewer';

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: TeamRole;
  status: 'active' | 'invited';
  lastActive?: ISODate;
};

export type RiderStats = {
  todayEarnings: Money;
  weekEarnings: Money;
  trips: number;
  onlineHours: number;
  acceptanceRate: number;
  rating: number;
  cashInHand: Money;
  level: string;
};

export type RideRequest = {
  id: string;
  // The customer order this job fulfils; handoff events are keyed by it on both phones.
  orderId?: string;
  service: ServiceType;
  pickup: Address;
  drop: Address;
  distanceKm: number;
  pickupDistanceKm: number;
  fare: Money;
  expiresInSec: number;
  package: PackageInfo;
  customerName: string;
  customerRating: number;
};

export type EarningsRange = 'daily' | 'weekly';

export type EarningsSummary = {
  range: EarningsRange;
  total: Money;
  trips: number;
  tips: Money;
  incentives: Money;
  series: SeriesPoint[];
};

export type Shift = {
  id: string;
  day: string;
  date: ISODate;
  start: string;
  end: string;
  zone: string;
  status: 'booked' | 'available' | 'full' | 'completed';
  bonus?: Money;
};

export type ZoneDemand = 'low' | 'medium' | 'high' | 'surge';

export type Zone = {
  id: string;
  name: string;
  demand: ZoneDemand;
  multiplier: number;
  x: number;
  y: number;
  activeRequests: number;
};

export type RiderDocument = {
  id: string;
  kind: 'national_id' | 'drivers_license' | 'vehicle_registration' | 'insurance';
  title: string;
  description: string;
  status: 'missing' | 'uploading' | 'in_review' | 'approved' | 'rejected';
  note?: string;
};

export type RiderOverview = {
  rider: Courier;
  stats: RiderStats;
  zone: string;
  online: boolean;
  goal: { trips: number; done: number; bonus: Money };
};

export type Faq = { id: string; category: string; question: string; answer: string };

export type Language = { code: string; name: string; nativeName: string; rtl?: boolean };

export type Country = { code: string; name: string; dialCode: string; flag: string; currency: string };

export type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  unlockedAt?: ISODate;
};

export type Contact = {
  id: string;
  name: string;
  phone: string;
  initials: string;
  city: string;
  addressId?: string;
  favourite: boolean;
};

export type ParcelTemplate = {
  id: string;
  name: string;
  package: PackageInfo;
  vehicle: VehicleType;
  dropAddressId?: string;
  usedCount: number;
};

export type Vehicle = {
  id: string;
  type: VehicleType;
  name: string;
  description: string;
  capacityKg: number;
  etaMin: number;
  price: Money;
};

export type ServiceItem = {
  id: string;
  type: ServiceType;
  title: string;
  subtitle: string;
  icon: string;
  badge?: string;
};

export type QuoteInput = {
  distanceKm: number;
  weightKg: number;
  vehicle: VehicleType;
  insurance?: boolean;
  coupon?: string;
  international?: boolean;
  express?: boolean;
  currency?: Currency;
};

export type Quote ={ lines: PriceLine[]; total: Money; etaMin: number };

export type SearchResults = {
  orders: Order[];
  addresses: Address[];
  contacts: Contact[];
  faqs: Faq[];
  services: ServiceItem[];
};

export type EarningsPeriod = EarningsRange | 'monthly';

export type HistoryTrip = {
  id: string;
  code: string;
  from: string;
  to: string;
  at: ISODate;
  distanceKm: number;
  durationMin: number;
  fare: Money;
  tip: Money;
  incentive: Money;
  status: 'delivered' | 'cancelled';
  rating?: number;
  note?: string;
};

export type RiderVehicle = {
  type: VehicleType;
  name: string;
  plate: string;
  year: number;
  capacityKg: number;
  maxSize: string;
  insuranceProvider: string;
  insuranceExpires: ISODate;
  registrationExpires: ISODate;
  inspectionDue: ISODate;
};

export type RiderReview = { id: string; customer: string; rating: number; text: string; tags: string[]; at: ISODate };

export type RatingSummary = { average: number; count: number; distribution: readonly number[]; praise: readonly { label: string; count: number }[] };

export type PayoutMethod = { id: string; kind: 'card' | 'bank'; label: string; detail: string; speed: string; feeRate: number; feeMin: number };

export type PayoutOverview = { available: Money; pending: Money; cashInHand: Money; nextAutoPayout: ISODate; methods: PayoutMethod[] };

export type LockerSize = 'S' | 'M' | 'L';

// A street on the CityMap grid by name, or the block midway between two parallel streets.
export type MapStreetRef = string | readonly [string, string];

export type Locker = {
  id: string;
  name: string;
  line1: string;
  area: string;
  distanceKm: number;
  hours: string;
  freeSlots: number;
  sizes: readonly LockerSize[];
  lat: number;
  lng: number;
  // Where the locker sits on the CityMap: a vertical (`v`) and a horizontal (`h`) street.
  map: { v: MapStreetRef; h: MapStreetRef };
};
