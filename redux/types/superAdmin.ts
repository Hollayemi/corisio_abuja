/**
 * Platform admin (/super-admin) contracts. Every shape here is what the NestJS
 * backend must return; SUPER_ADMIN_API.md lists the endpoints. Money is NGN.
 *
 * Nothing in the UI is computed from made-up data: when the backend can't
 * supply a metric yet (payouts and tickets arrive in Phase 2) it sends `null`
 * and the dashboard says "Not available yet".
 */

/* ------------------------------------------------------------------ */
/* Shared                                                              */
/* ------------------------------------------------------------------ */

export type SAPeriod = "today" | "7d" | "30d" | "90d" | "year" | "custom";

export type SAListParams = {
  search?: string;
  status?: string;
  /** ISO dates, inclusive. */
  from?: string;
  to?: string;
  sort?: string;
  page?: number;
  perPage?: number;
};

/** Required for suspend / reject / block: stored in the audit log. */
export type SAReasonRequest = { id: string; reason: string };
/** `reason` is required when suspending or blocking, optional when reactivating. */
export type SAStatusRequest = { id: string; status: string; reason?: string };

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

export type SADateRange = { from: string; to: string };

/** One KPI. `previous` is the same metric over the comparison range. */
export type SAKpi = { value: number; previous: number | null };

export type SAOverviewKpis = {
  totalUsers: SAKpi | null;
  totalStoreOwners: SAKpi | null;
  activeStores: SAKpi | null;
  listedProducts: SAKpi | null;
  totalOrders: SAKpi | null;
  /** Gross merchandise value: everything customers ordered. NOT Corisio revenue. */
  gmv: SAKpi | null;
  /** Customer payments confirmed by the payment provider. NOT Corisio revenue. */
  successfulPaymentVolume: SAKpi | null;
  /** What Corisio actually earns: commission only. */
  platformCommission: SAKpi | null;
  pendingOrders: SAKpi | null;
  pendingStoreApplications: SAKpi | null;
  /** Phase 2 */
  pendingPayouts: SAKpi | null;
  /** Phase 2 */
  openTickets: SAKpi | null;
};

export type SATrendPoint = {
  date: string;
  gmv: number;
  paymentVolume: number;
  commission: number;
  orders: number;
  newUsers: number;
  newStoreOwners: number;
  storesApproved: number;
  productsListed: number;
};

export type SAQueues = {
  pendingStoreApprovals: number;
  productsAwaitingModeration: number;
  failedPayments: number;
  /** Phase 2 (null until those modules exist) */
  pendingPayouts: number | null;
  refundRequests: number | null;
  openDisputes: number | null;
  priorityTickets: number | null;
};

export type SAActivityEvent = {
  id: string;
  type: string;
  description: string;
  /** Admin name, "system", "customer", "provider webhook"... */
  actor: string;
  createdAt: string;
  /** Path inside /super-admin, only when the viewer may open it. */
  href?: string | null;
};

export type SAOverview = {
  period: SADateRange;
  comparison: SADateRange;
  kpis: SAOverviewKpis;
  trend: SATrendPoint[];
  queues: SAQueues;
  recentActivity: SAActivityEvent[];
};

export type SAOverviewParams = { period: SAPeriod; from?: string; to?: string };

/* ------------------------------------------------------------------ */
/* Users (customers)                                                   */
/* ------------------------------------------------------------------ */

export type SAUserStatus = "active" | "suspended" | "blocked";

export type SAUserSummary = {
  id: string;
  name: string;
  /** Masked by the backend when the admin lacks full-PII permission. */
  email: string;
  phone: string | null;
  createdAt: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSpent: number;
  status: SAUserStatus;
};

export type SAUserDetail = SAUserSummary & {
  avatarUrl: string | null;
  recentOrders: { id: string; reference: string; total: number; status: string; createdAt: string }[];
  reviewsCount: number;
  ticketsCount: number | null;
  transactionReferences: string[];
  notes: { id: string; author: string; body: string; createdAt: string }[];
  statusReason: string | null;
};

/* ------------------------------------------------------------------ */
/* Store owners and stores                                             */
/* ------------------------------------------------------------------ */

export type SAStoreOwnerStatus = "active" | "suspended" | "blocked";

export type SAStoreOwnerSummary = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  createdAt: string;
  /** A store owner can own more than one store. */
  storesCount: number;
  status: SAStoreOwnerStatus;
};

export type SAStoreStatus = "pending" | "approved" | "rejected" | "suspended" | "closed";

export type SAStoreSummary = {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  ownerId: string;
  ownerName: string;
  city: string | null;
  createdAt: string;
  productsCount: number;
  ordersCount: number;
  status: SAStoreStatus;
};

/** Same shape the owner sees, plus who reviewed it. See StoreVerification. */
export type SAStoreVerification = {
  verification: "not_submitted" | "in_review" | "needs_info" | "approved";
  reviewNote: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  documents: import("./storeReview").VerificationDocument[];
};

/** What Corisio keeps from each order of this store. `overridePercent` null = the platform rate applies. */
export type SACommission = { platformPercent: number; overridePercent: number | null; effectivePercent: number };

export type SAStoreDetail = SAStoreSummary & {
  verification: SAStoreVerification;
  commission: SACommission;
  description: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  statusReason: string | null;
  statusHistory: { status: string; reason: string | null; by: string; at: string }[];
};

export type SAStoreOwnerDetail = SAStoreOwnerSummary & {
  statusReason: string | null;
  lastLoginAt: string | null;
  stores: { id: string; name: string; status: SAStoreStatus; productsCount: number; ordersCount: number }[];
  stats: { ordersCount: number; gmv: number; totalPaidOut: number; commissionPaid: number };
  recentOrders: { id: string; reference: string; storeName: string; total: number; status: string; createdAt: string }[];
};

/* ------------------------------------------------------------------ */
/* Payouts (store withdrawals)                                         */
/* ------------------------------------------------------------------ */

export type SAPayoutStatus = "requested" | "approved" | "paid" | "rejected" | "failed";

export type SADispatchAccount = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  dispatchOwner: boolean;
  dispatchCompanyId: string | null;
};

export type SADispatchBalances = { available: number; pendingClearing: number; totalCommission: number };

export type SADispatchCompany = {
  id: string;
  name: string;
  isActive: boolean;
  riders: number;
  accounts: number;
  /** Null for admins who can't see payouts. */
  balances: SADispatchBalances | null;
};

export type SAPayout = {
  id: string;
  reference: string;
  storeId: string;
  storeName: string;
  ownerName: string;
  amount: number;
  status: SAPayoutStatus;
  requestedAt: string;
  processedAt: string | null;
  bankName: string;
  accountName: string;
  /** Masked in lists ("******4821"). The full number only comes from the detail call. */
  accountNumber: string;
  reason: string | null;
  transferReference: string | null;
  reviewedBy: string | null;
};

export type SAPayoutSummary = {
  requested: { count: number; amount: number };
  approved: { count: number; amount: number };
  paidLast30Days: { count: number; amount: number };
};

/* ------------------------------------------------------------------ */
/* Products, categories                                                */
/* ------------------------------------------------------------------ */

export type SAProductStatus = "pending" | "published" | "rejected" | "suspended" | "draft";

export type SAProductSummary = {
  id: string;
  name: string;
  image: string | null;
  storeId: string;
  storeName: string;
  categoryName: string | null;
  price: number;
  stock: number | null;
  createdAt: string;
  status: SAProductStatus;
};

export type SACategory = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  image: string | null;
  productsCount: number;
  active: boolean;
  /** Percent. null = the parent's rate, else the platform rate. */
  commissionRate: number | null;
};

export type SACategoryInput = {
  name: string;
  parentId?: string | null;
  active?: boolean;
  image?: string;
  commissionRate?: number | null;
};

/* ------------------------------------------------------------------ */
/* Orders and payments                                                 */
/* ------------------------------------------------------------------ */

export type SAOrderSummary = {
  id: string;
  reference: string;
  customerName: string;
  storeName: string;
  total: number;
  /** Fulfilment statuses are configurable on the backend, so this is a string. */
  status: string;
  paymentStatus: string;
  fulfilment: string | null;
  createdAt: string;
};

export type SATransactionStatus = "pending" | "success" | "failed" | "refunded";

export type SATransaction = {
  id: string;
  reference: string;
  providerReference: string | null;
  provider: string;
  orderReference: string | null;
  customerName: string;
  amount: number;
  status: SATransactionStatus;
  /** Set once the server confirmed it with the provider (never by the browser). */
  verifiedAt: string | null;
  createdAt: string;
};

/* ------------------------------------------------------------------ */
/* Settings and audit                                                  */
/* ------------------------------------------------------------------ */

/** Policy lives in settings, not code (commission, limits, fulfilment, moderation). */
export type SASettings = {
  /** Percentage, e.g. 7.5. Applied at order time and stored with the order. */
  commissionPercent: number;
  dispatchCommissionPercent: number;
  productModeration: "immediate" | "moderated";
  fulfilmentMethods: ("pickup" | "delivery")[];
  minWithdrawal: number | null;
  currency: string;
};

export type SAActivityLog = {
  id: string;
  action: string;
  actor: string;
  actorRole: string | null;
  target: string | null;
  reason: string | null;
  ip: string | null;
  requestId: string | null;
  createdAt: string;
};

export type SARefund = {
  id: string;
  orderId: string;
  orderReference: string;
  storeName: string;
  customerName: string;
  customerEmail: string;
  paymentReference: string;
  amount: number;
  status: "requested" | "processing" | "processed" | "failed" | "rejected";
  reason: string;
  note: string | null;
  failureReason: string | null;
  reviewedBy: string | null;
  createdAt: string;
  processedAt: string | null;
};
