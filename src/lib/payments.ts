import type { StatusTagVariant } from "@/components/ui";
import type {
  MonthlyRevenuePoint,
  PaymentMethod,
  PaymentMethodBreakdownItem,
  PaymentRecord,
  PaymentsSummary,
  PaymentStatus,
  RefundRecord,
  RevenueAnalyticsResult,
  RevenueRangeKey,
  SubscriptionFinancialSummary,
  SubscriptionRecord,
} from "@/types";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  upi: "UPI",
  bank_transfer: "Bank Transfer",
  cash: "Cash",
  other: "Other",
};

export const PAYMENT_METHOD_COLORS: Record<PaymentMethod, string> = {
  upi: "#1d4ed8",
  bank_transfer: "#3b82f6",
  cash: "#64748b",
  other: "#9ca3af",
};

export const PAYMENT_METHOD_OPTIONS = (
  Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]
).map((value) => ({
  value,
  label: PAYMENT_METHOD_LABELS[value],
}));

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending_verification: "Pending Verification",
  verified: "Verified",
  rejected: "Rejected",
  failed: "Failed",
  refunded: "Refunded",
  partially_refunded: "Partially Refunded",
};

export const PAYMENT_STATUS_VARIANTS: Record<PaymentStatus, StatusTagVariant> = {
  pending_verification: "warning",
  verified: "success",
  rejected: "error",
  failed: "error",
  refunded: "neutral",
  partially_refunded: "brand",
};

export const PAYMENT_STATUS_OPTIONS = (
  Object.keys(PAYMENT_STATUS_LABELS) as PaymentStatus[]
).map((value) => ({
  value,
  label: PAYMENT_STATUS_LABELS[value],
}));

export const REVENUE_RANGE_OPTIONS: ReadonlyArray<{
  value: RevenueRangeKey;
  label: string;
}> = [
  { value: "3m", label: "Last 3 Months" },
  { value: "6m", label: "Last 6 Months" },
  { value: "12m", label: "Last 12 Months" },
  { value: "all", label: "All Time" },
];

/**
 * Only verified (including subsequently refunded/partially refunded) payments
 * represent collected gross revenue. Pending, rejected, and failed payments
 * are strictly excluded.
 */
export function isReceivedRevenueStatus(status: PaymentStatus): boolean {
  return (
    status === "verified" ||
    status === "partially_refunded" ||
    status === "refunded"
  );
}

export function isPaymentOverdue(
  payment: PaymentRecord,
  todayIso: string,
): boolean {
  if (!payment.dueDate) return false;
  if (isReceivedRevenueStatus(payment.status)) return false;
  return payment.dueDate < todayIso;
}

export function getRefundedAmountForPayment(
  paymentId: string,
  refunds: readonly RefundRecord[],
): number {
  return refunds
    .filter((refund) => refund.paymentId === paymentId)
    .reduce((sum, refund) => sum + refund.amountInr, 0);
}

export function getRefundableBalance(
  payment: PaymentRecord,
  refunds: readonly RefundRecord[],
): number {
  if (
    payment.status !== "verified" &&
    payment.status !== "partially_refunded"
  ) {
    return 0;
  }
  const refunded = getRefundedAmountForPayment(payment.id, refunds);
  return Math.max(0, payment.amountInr - refunded);
}

export function computeSubscriptionFinancials(
  subscription: SubscriptionRecord,
  payments: readonly PaymentRecord[],
  refunds: readonly RefundRecord[],
): SubscriptionFinancialSummary {
  const related = payments.filter((p) => p.subscriptionId === subscription.id);
  const grossVerifiedPaidInr = related
    .filter((p) => isReceivedRevenueStatus(p.status))
    .reduce((sum, p) => sum + p.amountInr, 0);
  const pendingPaidInr = related
    .filter((p) => p.status === "pending_verification")
    .reduce((sum, p) => sum + p.amountInr, 0);
  const relatedPaymentIds = new Set(related.map((p) => p.id));
  const refundedInr = refunds
    .filter((r) => relatedPaymentIds.has(r.paymentId))
    .reduce((sum, r) => sum + r.amountInr, 0);
  const netPaidInr = Math.max(0, grossVerifiedPaidInr - refundedInr);
  const outstandingInr =
    subscription.status === "cancelled"
      ? 0
      : Math.max(0, subscription.amountInr - netPaidInr);

  return {
    totalDueInr: subscription.amountInr,
    grossVerifiedPaidInr,
    pendingPaidInr,
    refundedInr,
    netPaidInr,
    outstandingInr,
  };
}

export const DEMO_REFERENCE_DATE = "2026-12-31";

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function computePaymentsSummary(
  payments: readonly PaymentRecord[],
  refunds: readonly RefundRecord[],
  subscriptions: readonly SubscriptionRecord[],
  todayIso: string = getTodayIsoDate(),
): PaymentsSummary {
  const currentMonthKey = todayIso.slice(0, 7);

  const grossVerifiedRevenue = payments
    .filter((p) => isReceivedRevenueStatus(p.status))
    .reduce((sum, p) => sum + p.amountInr, 0);

  const totalRefunded = refunds.reduce((sum, r) => sum + r.amountInr, 0);
  const totalRevenueReceived = Math.max(0, grossVerifiedRevenue - totalRefunded);

  const monthVerified = payments
    .filter(
      (p) =>
        isReceivedRevenueStatus(p.status) &&
        p.paymentDate.slice(0, 7) === currentMonthKey,
    )
    .reduce((sum, p) => sum + p.amountInr, 0);
  const monthRefunded = refunds
    .filter((r) => r.refundDate.slice(0, 7) === currentMonthKey)
    .reduce((sum, r) => sum + r.amountInr, 0);
  const receivedThisMonth = Math.max(0, monthVerified - monthRefunded);

  const pendingPayments = payments.filter(
    (p) => p.status === "pending_verification",
  );
  const overduePayments = payments.filter((p) => isPaymentOverdue(p, todayIso));

  const outstandingAmount = subscriptions.reduce((sum, sub) => {
    const fin = computeSubscriptionFinancials(sub, payments, refunds);
    return sum + fin.outstandingInr;
  }, 0);

  return {
    grossVerifiedRevenue,
    totalRevenueReceived,
    receivedThisMonth,
    pendingPaymentsAmount: pendingPayments.reduce(
      (sum, p) => sum + p.amountInr,
      0,
    ),
    pendingPaymentsCount: pendingPayments.length,
    overduePaymentsAmount: overduePayments.reduce(
      (sum, p) => sum + p.amountInr,
      0,
    ),
    overduePaymentsCount: overduePayments.length,
    totalRefunded,
    refundCount: refunds.length,
    outstandingAmount,
  };
}

function getMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const date = new Date(Number(yearStr), Number(monthStr) - 1, 1);
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "2-digit",
  }).format(date);
}

function getRecentMonthKeys(count: number, endIsoDate: string): string[] {
  const [endYear, endMonth] = endIsoDate.slice(0, 7).split("-").map(Number);
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(endYear, endMonth - 1 - i, 1);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    keys.push(`${y}-${m}`);
  }
  return keys;
}

export function computeRevenueAnalytics(
  payments: readonly PaymentRecord[],
  refunds: readonly RefundRecord[],
  range: RevenueRangeKey,
  todayIso: string = getTodayIsoDate(),
): RevenueAnalyticsResult {
  let monthKeys: string[];
  if (range === "3m") {
    monthKeys = getRecentMonthKeys(3, todayIso);
  } else if (range === "6m") {
    monthKeys = getRecentMonthKeys(6, todayIso);
  } else if (range === "12m") {
    monthKeys = getRecentMonthKeys(12, todayIso);
  } else {
    const allKeys = new Set<string>();
    for (const p of payments) allKeys.add(p.paymentDate.slice(0, 7));
    for (const r of refunds) allKeys.add(r.refundDate.slice(0, 7));
    monthKeys = Array.from(allKeys).sort();
    if (monthKeys.length === 0) monthKeys = getRecentMonthKeys(6, todayIso);
  }

  const allowedMonths = new Set(monthKeys);
  const bucketMap = new Map<string, MonthlyRevenuePoint>();
  for (const key of monthKeys) {
    bucketMap.set(key, {
      monthKey: key,
      label: getMonthLabel(key),
      grossVerified: 0,
      refunded: 0,
      netRevenue: 0,
      pending: 0,
    });
  }

  const methodMap = new Map<PaymentMethod, PaymentMethodBreakdownItem>();
  for (const method of Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]) {
    methodMap.set(method, {
      method,
      label: PAYMENT_METHOD_LABELS[method],
      verifiedAmount: 0,
      refundedAmount: 0,
      netAmount: 0,
      count: 0,
      color: PAYMENT_METHOD_COLORS[method],
    });
  }

  let grossVerified = 0;
  let pendingAmount = 0;
  let rejectedAmount = 0;
  let failedAmount = 0;
  let totalRefunded = 0;

  const paymentMethodById = new Map<string, PaymentMethod>();
  for (const p of payments) {
    paymentMethodById.set(p.id, p.method);
    const monthKey = p.paymentDate.slice(0, 7);
    if (!allowedMonths.has(monthKey)) continue;

    const bucket = bucketMap.get(monthKey);
    if (isReceivedRevenueStatus(p.status)) {
      grossVerified += p.amountInr;
      if (bucket) bucket.grossVerified += p.amountInr;
      const mItem = methodMap.get(p.method);
      if (mItem) {
        mItem.verifiedAmount += p.amountInr;
        mItem.count += 1;
      }
    } else if (p.status === "pending_verification") {
      pendingAmount += p.amountInr;
      if (bucket) bucket.pending += p.amountInr;
    } else if (p.status === "rejected") {
      rejectedAmount += p.amountInr;
    } else if (p.status === "failed") {
      failedAmount += p.amountInr;
    }
  }

  for (const r of refunds) {
    const monthKey = r.refundDate.slice(0, 7);
    if (!allowedMonths.has(monthKey)) continue;

    totalRefunded += r.amountInr;
    const bucket = bucketMap.get(monthKey);
    if (bucket) bucket.refunded += r.amountInr;

    const method = paymentMethodById.get(r.paymentId);
    if (method) {
      const mItem = methodMap.get(method);
      if (mItem) mItem.refundedAmount += r.amountInr;
    }
  }

  const series = monthKeys.map((key) => {
    const point = bucketMap.get(key)!;
    return {
      ...point,
      netRevenue: Math.max(0, point.grossVerified - point.refunded),
    };
  });

  const byMethod = (Array.from(methodMap.values()) as PaymentMethodBreakdownItem[]).map(
    (item) => ({
      ...item,
      netAmount: Math.max(0, item.verifiedAmount - item.refundedAmount),
    }),
  );

  return {
    series,
    byMethod,
    grossVerified,
    totalRefunded,
    netRevenue: Math.max(0, grossVerified - totalRefunded),
    pendingAmount,
    rejectedAmount,
    failedAmount,
  };
}
