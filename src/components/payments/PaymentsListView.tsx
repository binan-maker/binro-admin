"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Plus,
  Receipt,
} from "lucide-react";
import type {
  PaymentMethod,
  PaymentSortField,
  PaymentStatus,
  SortDirection,
} from "@/types";
import {
  Button,
  EmptyState,
  Input,
  PageContainer,
  SearchInput,
  SectionHeading,
  Select,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import { useCustomers } from "@/components/customers";
import { useMounted } from "@/hooks";
import {
  DEMO_REFERENCE_DATE,
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_OPTIONS,
  PAYMENT_STATUS_VARIANTS,
  cn,
  computePaymentsSummary,
  formatINR,
  formatShortDate,
  getTodayIsoDate,
  isPaymentOverdue,
} from "@/lib";
import { PaymentSummaryCards } from "./PaymentSummaryCards";
import { RecordPaymentModal } from "./RecordPaymentModal";
import { RevenueAnalyticsSection } from "./RevenueAnalyticsSection";

const PAGE_SIZE = 10;

type PaymentsTab = "ledger" | "analytics";

function SortIcon({
  field,
  activeField,
  direction,
}: {
  field: PaymentSortField;
  activeField: PaymentSortField;
  direction: SortDirection;
}) {
  if (field !== activeField) {
    return (
      <ArrowUpDown
        className="h-3.5 w-3.5 text-subtle-foreground"
        aria-hidden="true"
      />
    );
  }
  return direction === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
  );
}

export function PaymentsListView() {
  const searchParams = useSearchParams();
  const initialTab: PaymentsTab =
    searchParams.get("tab") === "analytics" ? "analytics" : "ledger";
  const initialRecordOpen = searchParams.get("record") === "1";
  const presetCustomerId = searchParams.get("customer") ?? "";
  const presetSubscriptionId = searchParams.get("subscription") ?? "";

  const { customers, subscriptions, paymentRecords, refundRecords } =
    useCustomers();

  const [activeTab, setActiveTab] = useState<PaymentsTab>(initialTab);
  const [recordOpen, setRecordOpen] = useState(initialRecordOpen);

  const [search, setSearch] = useState("");
  const [customerFilter, setCustomerFilter] = useState(presetCustomerId);
  const [methodFilter, setMethodFilter] = useState<"all" | PaymentMethod>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | PaymentStatus>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortField, setSortField] = useState<PaymentSortField>("paymentDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(1);

  const mounted = useMounted();
  const todayIso = mounted ? getTodayIsoDate() : DEMO_REFERENCE_DATE;
  const summary = computePaymentsSummary(
    paymentRecords,
    refundRecords,
    subscriptions,
    todayIso,
  );

  const customerMap = new Map(customers.map((c) => [c.id, c]));
  const subscriptionMap = new Map(subscriptions.map((s) => [s.id, s]));

  const filtered = paymentRecords.filter((payment) => {
    const customer = customerMap.get(payment.customerId);
    const sub = payment.subscriptionId
      ? subscriptionMap.get(payment.subscriptionId)
      : undefined;

    if (customerFilter && payment.customerId !== customerFilter) return false;
    if (methodFilter !== "all" && payment.method !== methodFilter) return false;
    if (statusFilter !== "all" && payment.status !== statusFilter) return false;
    if (dateFrom && payment.paymentDate < dateFrom) return false;
    if (dateTo && payment.paymentDate > dateTo) return false;

    const q = search.trim().toLowerCase();
    if (q) {
      const hay = [
        payment.id,
        payment.invoiceRef,
        payment.transactionRef,
        customer?.ownerName ?? "",
        customer?.businessName ?? "",
        sub?.id ?? "",
        sub?.planName ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const ca = customerMap.get(a.customerId);
    const cb = customerMap.get(b.customerId);
    let cmp = 0;
    switch (sortField) {
      case "id":
        cmp = a.id.localeCompare(b.id);
        break;
      case "customer":
        cmp = (ca?.ownerName ?? "").localeCompare(cb?.ownerName ?? "");
        break;
      case "business":
        cmp = (ca?.businessName ?? "").localeCompare(cb?.businessName ?? "");
        break;
      case "subscription":
        cmp = (a.subscriptionId ?? "").localeCompare(b.subscriptionId ?? "");
        break;
      case "amount":
        cmp = a.amountInr - b.amountInr;
        break;
      case "method":
        cmp = a.method.localeCompare(b.method);
        break;
      case "status":
        cmp = a.status.localeCompare(b.status);
        break;
      case "paymentDate":
      default:
        cmp = a.paymentDate.localeCompare(b.paymentDate);
        break;
    }
    return sortDirection === "asc" ? cmp : -cmp;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = sorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const hasFilters = Boolean(
    search.trim() ||
      customerFilter ||
      methodFilter !== "all" ||
      statusFilter !== "all" ||
      dateFrom ||
      dateTo,
  );

  const clearFilters = () => {
    setSearch("");
    setCustomerFilter("");
    setMethodFilter("all");
    setStatusFilter("all");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const handleSort = (field: PaymentSortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection(field === "paymentDate" || field === "amount" ? "desc" : "asc");
    }
    setPage(1);
  };

  return (
    <PageContainer className="space-y-6">
      <SectionHeading
        as="h1"
        title="Payments & Revenue"
        description="Track BinRo software subscription payments, manual UPI verification, refunds, and net revenue."
        action={
          <Button
            variant="primary"
            size="md"
            onClick={() => setRecordOpen(true)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Record Payment
          </Button>
        }
      />

      {/* Explicit scope clarification */}
      <SurfaceCard className="flex items-start gap-2.5 bg-surface px-4 py-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
        <span>
          <strong className="font-medium text-foreground">
            BinRo Subscription Revenue Only:
          </strong>{" "}
          This module tracks payments from PG owners for BinRo software
          subscriptions — not tenant rent, security deposits, or tenant refunds.
          Pending, rejected, and failed payments are excluded from revenue. Demo
          records only (no payment gateway or Supabase connected).
        </span>
      </SurfaceCard>

      {/* 6 Summary Cards */}
      <PaymentSummaryCards summary={summary} />

      {/* View Tabs */}
      <div className="border-b border-border">
        <div
          role="tablist"
          aria-label="Payments module views"
          className="flex items-center gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ledger"}
            onClick={() => setActiveTab("ledger")}
            className={cn(
              "relative whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
              activeTab === "ledger"
                ? "text-brand"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Payments Ledger ({paymentRecords.length})
            {activeTab === "ledger" ? (
              <span
                className="absolute inset-x-0 bottom-0 h-0.5 bg-brand"
                aria-hidden="true"
              />
            ) : null}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "analytics"}
            onClick={() => setActiveTab("analytics")}
            className={cn(
              "relative whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
              activeTab === "analytics"
                ? "text-brand"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Revenue Analytics
            {activeTab === "analytics" ? (
              <span
                className="absolute inset-x-0 bottom-0 h-0.5 bg-brand"
                aria-hidden="true"
              />
            ) : null}
          </button>
        </div>
      </div>

      {activeTab === "analytics" ? (
        <RevenueAnalyticsSection />
      ) : (
        <div className="space-y-4">
          {/* Filters */}
          <SurfaceCard className="space-y-3 bg-surface p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
              <div className="lg:col-span-2">
                <SearchInput
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search ID, UTR / reference, customer, business, or plan..."
                  aria-label="Search payments"
                />
              </div>

              <Select
                aria-label="Filter by customer"
                value={customerFilter}
                onChange={(e) => {
                  setCustomerFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: "", label: "All Customers" },
                  ...customers.map((c) => ({
                    value: c.id,
                    label: `${c.ownerName} (${c.businessName})`,
                  })),
                ]}
              />

              <Select
                aria-label="Filter by payment method"
                value={methodFilter}
                onChange={(e) => {
                  setMethodFilter(e.target.value as "all" | PaymentMethod);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "All Methods" },
                  ...PAYMENT_METHOD_OPTIONS,
                ]}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Select
                aria-label="Filter by payment status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as "all" | PaymentStatus);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "All Statuses" },
                  ...PAYMENT_STATUS_OPTIONS,
                ]}
              />

              <Input
                type="date"
                aria-label="Payment date from"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
              />

              <Input
                type="date"
                aria-label="Payment date to"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
              />

              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <span className="text-xs text-muted-foreground tabular-nums">
                  {sorted.length} result{sorted.length === 1 ? "" : "s"}
                </span>
                {hasFilters ? (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : null}
              </div>
            </div>
          </SurfaceCard>

          {/* Table (Desktop) & Cards (Mobile) */}
          <SurfaceCard padded={false} className="overflow-hidden bg-surface">
            {sorted.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title="No matching payments found"
                description="Try adjusting your search query or clearing the active filters."
                action={
                  hasFilters ? (
                    <Button variant="outline" size="sm" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setRecordOpen(true)}
                    >
                      Record Payment
                    </Button>
                  )
                }
              />
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[1060px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border bg-surface text-xs font-medium text-muted-foreground">
                        {(
                          [
                            ["id", "Payment ID"],
                            ["customer", "Customer"],
                            ["business", "Business Name"],
                            ["subscription", "Subscription"],
                            ["amount", "Amount"],
                            ["method", "Method"],
                          ] as const
                        ).map(([field, label]) => (
                          <th
                            key={field}
                            className={cn(
                              "px-4 py-3",
                              field === "amount" && "text-right",
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => handleSort(field)}
                              className="inline-flex items-center gap-1 hover:text-foreground"
                            >
                              {label}
                              <SortIcon
                                field={field}
                                activeField={sortField}
                                direction={sortDirection}
                              />
                            </button>
                          </th>
                        ))}
                        <th className="px-4 py-3">Transaction Ref</th>
                        <th className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleSort("paymentDate")}
                            className="inline-flex items-center gap-1 hover:text-foreground"
                          >
                            Date
                            <SortIcon
                              field="paymentDate"
                              activeField={sortField}
                              direction={sortDirection}
                            />
                          </button>
                        </th>
                        <th className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleSort("status")}
                            className="inline-flex items-center gap-1 hover:text-foreground"
                          >
                            Status
                            <SortIcon
                              field="status"
                              activeField={sortField}
                              direction={sortDirection}
                            />
                          </button>
                        </th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {pageItems.map((payment) => {
                        const customer = customerMap.get(payment.customerId);
                        const sub = payment.subscriptionId
                          ? subscriptionMap.get(payment.subscriptionId)
                          : undefined;
                        const overdue = isPaymentOverdue(payment, todayIso);

                        return (
                          <tr
                            key={payment.id}
                            className="bg-surface transition-colors hover:bg-surface-muted/60"
                          >
                            <td className="px-4 py-3 font-mono text-xs font-medium text-brand">
                              <Link
                                href={`/payments/${payment.id}`}
                                className="hover:underline"
                              >
                                {payment.id}
                              </Link>
                            </td>
                            <td className="px-4 py-3 text-foreground">
                              {customer ? (
                                <Link
                                  href={`/customers/${customer.id}`}
                                  className="font-medium hover:text-brand hover:underline"
                                >
                                  {customer.ownerName}
                                </Link>
                              ) : (
                                <span className="text-muted-foreground">
                                  {payment.customerId}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground">
                              {customer?.businessName ?? "—"}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              {sub ? (
                                <Link
                                  href={`/subscriptions/${sub.id}`}
                                  className="text-foreground hover:text-brand hover:underline"
                                >
                                  <span className="font-mono text-muted-foreground">
                                    {sub.id}
                                  </span>{" "}
                                  · {sub.planName}
                                </Link>
                              ) : (
                                <span className="text-subtle-foreground">
                                  Unlinked
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-foreground tabular-nums">
                              {formatINR(payment.amountInr)}
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground">
                              {PAYMENT_METHOD_LABELS[payment.method]}
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground">
                              {payment.transactionRef || "—"}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground tabular-nums">
                              <div>{formatShortDate(payment.paymentDate)}</div>
                              {overdue ? (
                                <span className="text-[10px] font-medium text-error">
                                  Overdue
                                </span>
                              ) : null}
                            </td>
                            <td className="px-4 py-3">
                              <StatusTag
                                variant={PAYMENT_STATUS_VARIANTS[payment.status]}
                              >
                                {PAYMENT_STATUS_LABELS[payment.status]}
                              </StatusTag>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Link
                                href={`/payments/${payment.id}`}
                                className="inline-flex h-8 items-center rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted hover:text-brand"
                              >
                                {payment.status === "pending_verification"
                                  ? "Review"
                                  : "Details"}
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile & Tablet Cards */}
                <div className="divide-y divide-border lg:hidden">
                  {pageItems.map((payment) => {
                    const customer = customerMap.get(payment.customerId);
                    const sub = payment.subscriptionId
                      ? subscriptionMap.get(payment.subscriptionId)
                      : undefined;
                    const overdue = isPaymentOverdue(payment, todayIso);

                    return (
                      <div key={payment.id} className="space-y-3 bg-surface p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/payments/${payment.id}`}
                              className="font-mono text-xs font-semibold text-brand hover:underline"
                            >
                              {payment.id}
                            </Link>
                            <p className="mt-0.5 text-sm font-medium text-foreground">
                              {customer?.ownerName ?? payment.customerId}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {customer?.businessName ?? "—"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-sm font-semibold text-foreground tabular-nums">
                              {formatINR(payment.amountInr)}
                            </p>
                            <StatusTag
                              variant={PAYMENT_STATUS_VARIANTS[payment.status]}
                              className="mt-1"
                            >
                              {PAYMENT_STATUS_LABELS[payment.status]}
                            </StatusTag>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                          <div>
                            <span className="block text-[11px] text-subtle-foreground">
                              Method
                            </span>
                            {PAYMENT_METHOD_LABELS[payment.method]}
                          </div>
                          <div>
                            <span className="block text-[11px] text-subtle-foreground">
                              Date
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatShortDate(payment.paymentDate)}
                            </span>
                            {overdue ? (
                              <span className="ml-1.5 text-[10px] font-medium text-error">
                                Overdue
                              </span>
                            ) : null}
                          </div>
                          <div className="col-span-2">
                            <span className="block text-[11px] text-subtle-foreground">
                              Subscription / Ref
                            </span>
                            <span className="font-mono">
                              {sub ? `${sub.id} (${sub.planName})` : "Unlinked"} ·{" "}
                              {payment.transactionRef || "No ref"}
                            </span>
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <Link
                            href={`/payments/${payment.id}`}
                            className="inline-flex h-8 items-center rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-muted hover:text-brand"
                          >
                            {payment.status === "pending_verification"
                              ? "Review & Verify"
                              : "View Details"}
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground">
                  <span className="tabular-nums">
                    Showing {(safePage - 1) * PAGE_SIZE + 1}–
                    {Math.min(safePage * PAGE_SIZE, sorted.length)} of{" "}
                    {sorted.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Prev
                    </Button>
                    <span className="font-mono tabular-nums">
                      {safePage} / {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </SurfaceCard>
        </div>
      )}

      <RecordPaymentModal
        open={recordOpen}
        defaultCustomerId={presetCustomerId}
        defaultSubscriptionId={presetSubscriptionId}
        onClose={() => setRecordOpen(false)}
      />
    </PageContainer>
  );
}
