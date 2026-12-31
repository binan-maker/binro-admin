export type SubscriptionBillingCycle = "monthly" | "quarterly" | "annual";

export type SubscriptionLifecycleStatus =
  | "active"
  | "pending"
  | "expired"
  | "cancelled";

export interface SubscriptionRecord {
  id: string;
  customerId: string;
  planName: string;
  billingCycle: SubscriptionBillingCycle;
  amountInr: number;
  startDate: string; // YYYY-MM-DD
  renewalDate: string | null; // YYYY-MM-DD
  status: SubscriptionLifecycleStatus;
  notes: string;
  createdAt: string; // YYYY-MM-DD
  updatedAt: string; // YYYY-MM-DD
}

export interface SubscriptionFinancialSummary {
  totalDueInr: number;
  grossVerifiedPaidInr: number;
  pendingPaidInr: number;
  refundedInr: number;
  netPaidInr: number;
  outstandingInr: number;
}
