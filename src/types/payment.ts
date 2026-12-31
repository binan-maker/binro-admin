export type PaymentMethod = "upi" | "bank_transfer" | "cash" | "other";

export type PaymentStatus =
  | "pending_verification"
  | "verified"
  | "rejected"
  | "failed"
  | "refunded"
  | "partially_refunded";

export interface PaymentProofAttachment {
  fileName: string;
  fileSizeLabel: string;
  uploadedAt: string; // YYYY-MM-DD
  note?: string;
}

export interface PaymentVerificationEntry {
  id: string;
  action: "recorded" | "verified" | "rejected" | "failed" | "refund_recorded";
  statusAfter: PaymentStatus;
  actor: string; // Placeholder admin identity until auth is added
  timestamp: string; // YYYY-MM-DD
  notes: string;
}

export type RefundType = "full" | "partial";

export interface RefundRecord {
  id: string;
  paymentId: string;
  customerId: string;
  subscriptionId: string | null;
  type: RefundType;
  amountInr: number;
  reason: string;
  refundDate: string; // YYYY-MM-DD
  transactionRef: string;
  internalNotes: string;
  recordedBy: string; // Placeholder admin identity until auth is added
  createdAt: string; // YYYY-MM-DD
}

export interface PaymentRecord {
  id: string;
  invoiceRef: string;
  customerId: string;
  subscriptionId: string | null;
  amountInr: number;
  method: PaymentMethod;
  transactionRef: string;
  paymentDate: string; // YYYY-MM-DD
  dueDate: string | null; // YYYY-MM-DD
  status: PaymentStatus;
  internalNotes: string;
  proofAttachment: PaymentProofAttachment | null;
  verifiedAt: string | null; // YYYY-MM-DD
  verifiedBy: string | null;
  rejectionReason: string | null;
  verificationHistory: readonly PaymentVerificationEntry[];
  createdAt: string; // YYYY-MM-DD
  updatedAt: string; // YYYY-MM-DD
}

export interface RecordPaymentInput {
  customerId: string;
  subscriptionId: string | null;
  amountInr: number;
  method: PaymentMethod;
  transactionRef: string;
  paymentDate: string;
  dueDate: string | null;
  internalNotes: string;
  proofFileName?: string;
  proofNote?: string;
}

export interface RecordRefundInput {
  paymentId: string;
  type: RefundType;
  amountInr: number;
  reason: string;
  refundDate: string;
  transactionRef: string;
  internalNotes: string;
}

export interface PaymentsSummary {
  grossVerifiedRevenue: number;
  totalRevenueReceived: number; // Net = gross verified - total refunded
  receivedThisMonth: number; // Net verified received in current YYYY-MM
  pendingPaymentsAmount: number;
  pendingPaymentsCount: number;
  overduePaymentsAmount: number;
  overduePaymentsCount: number;
  totalRefunded: number;
  refundCount: number;
  outstandingAmount: number;
}

export type PaymentSortField =
  | "id"
  | "customer"
  | "business"
  | "subscription"
  | "amount"
  | "method"
  | "paymentDate"
  | "status";

export type RevenueRangeKey = "3m" | "6m" | "12m" | "all";

export interface MonthlyRevenuePoint {
  monthKey: string; // YYYY-MM
  label: string; // e.g. "Dec 26"
  grossVerified: number;
  refunded: number;
  netRevenue: number;
  pending: number;
}

export interface PaymentMethodBreakdownItem {
  method: PaymentMethod;
  label: string;
  verifiedAmount: number;
  refundedAmount: number;
  netAmount: number;
  count: number;
  color: string;
}

export interface RevenueAnalyticsResult {
  series: readonly MonthlyRevenuePoint[];
  byMethod: readonly PaymentMethodBreakdownItem[];
  grossVerified: number;
  totalRefunded: number;
  netRevenue: number;
  pendingAmount: number;
  rejectedAmount: number;
  failedAmount: number;
}
