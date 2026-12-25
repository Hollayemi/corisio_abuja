/**
 * Store verification and earnings: what a store owner sees. Endpoints are
 * scoped by store id (like the store profile): /stores/:storeId/verification
 * and /stores/:storeId/payouts. See STORE_OWNER_API.md for the backend contract.
 */

/* ------------------------------------------------------------------ */
/* Verification                                                        */
/* ------------------------------------------------------------------ */

export type StoreReviewStatus = "pending" | "approved" | "rejected" | "suspended" | "closed";

/** Where the owner's documents are in the review. */
export type VerificationState = "not_submitted" | "in_review" | "needs_info" | "approved";

export type DocumentType = "cac_certificate" | "owner_id" | "proof_of_address";

export type DocumentStatus = "missing" | "uploaded" | "approved" | "changes_requested";

export type VerificationDocument = {
  type: DocumentType;
  label: string;
  /** One line telling the owner what is acceptable. */
  hint: string;
  required: boolean;
  status: DocumentStatus;
  /** What the reviewer wants changed (only when status is changes_requested). */
  note: string | null;
  fileName: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  uploadedAt: string | null;
  /** Short-lived link to view the file. */
  url: string | null;
};

export type StoreVerification = {
  storeId: string;
  storeStatus: StoreReviewStatus;
  /** Why the store was rejected or suspended. */
  statusReason: string | null;
  verification: VerificationState;
  /** The reviewer's request for more information, when verification is needs_info. */
  reviewNote: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  /** All required documents are uploaded and none still needs changes. */
  canSubmit: boolean;
  documents: VerificationDocument[];
};

export type UploadDocumentRequest = { storeId: string; type: DocumentType; file: File };

/* ------------------------------------------------------------------ */
/* Earnings and withdrawals                                            */
/* ------------------------------------------------------------------ */

export type BankAccount = {
  bankCode: string;
  bankName: string;
  /** Resolved by the bank when the account is saved, never typed by the owner. */
  accountName: string;
  accountLast4: string;
  verifiedAt: string;
};

export type Bank = { code: string; name: string };

export type PayoutSummary = {
  currency: string;
  /** Cleared money the owner can withdraw right now. */
  available: number;
  /** Paid orders that haven't cleared yet (for example, not delivered). */
  pendingClearing: number;
  /** Withdrawal requests Corisio hasn't paid yet. */
  withdrawalInReview: number;
  totalWithdrawn: number;
  totalCommission: number;
  minWithdrawal: number | null;
  bankAccount: BankAccount | null;
  canWithdraw: boolean;
  /** Plain-language reason when canWithdraw is false. */
  cannotWithdrawReason: string | null;
};

export type PayoutStatus = "requested" | "approved" | "paid" | "rejected" | "failed";

export type Payout = {
  id: string;
  reference: string;
  amount: number;
  status: PayoutStatus;
  requestedAt: string;
  processedAt: string | null;
  /** Why it was rejected or failed. */
  reason: string | null;
  /** Bank transfer reference once paid. */
  transferReference: string | null;
  bankLabel: string;
};

export type EarningStatus = "pending" | "available" | "refunded";

/** One order's money: what the customer paid, Corisio's commission, what the store keeps. */
export type EarningLine = {
  orderId: string;
  orderNumber: string;
  date: string;
  orderTotal: number;
  /** Store lines only: what the dispatch company was paid for this order. */
  deliveryFee?: number | null;
  commissionPercent: number | null;
  commission: number | null;
  net: number | null;
  status: EarningStatus;
};

export type PayoutListParams = { storeId: string; status?: PayoutStatus; page?: number; perPage?: number };
export type EarningsParams = { storeId: string; page?: number; perPage?: number };
export type RequestPayoutRequest = {
  storeId: string;
  amount: number;
  /** Generated once per attempt so a double click can't pay out twice. */
  clientRequestId: string;
};
export type SaveBankAccountRequest = { storeId: string; bankCode: string; accountNumber: string };
export type ResolveBankAccountRequest = SaveBankAccountRequest;
/** The name the bank has on file for an account number, shown so the owner can confirm it. */
export type ResolvedBankAccount = { accountName: string };
