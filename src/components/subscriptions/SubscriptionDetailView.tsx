"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CreditCard, Info, Plus } from "lucide-react";
import type { SubscriptionLifecycleStatus } from "@/types";
import {
  Breadcrumbs,
  Button,
  ConfirmDialog,
  EmptyState,
  PageContainer,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import { useCustomers } from "@/components/customers";
import { EntityActivitySection } from "@/components/activity";
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_VARIANTS,
  SUBSCRIPTION_BILLING_CYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_VARIANTS,
  computeSubscriptionFinancials,
  formatINR,
  formatShortDate,
} from "@/lib";

export function SubscriptionDetailView() {
  const params = useParams<{ id: string }>();
  const subId = decodeURIComponent(params.id ?? "");
  const {
    getSubscriptionById,
    getCustomerById,
    getPaymentsBySubscriptionId,
    getActivityLogsBySubscriptionId,
    paymentRecords,
    refundRecords,
    updateSubscriptionStatus,
  } = useCustomers();

  const [pendingStatus, setPendingStatus] =
    useState<SubscriptionLifecycleStatus | null>(null);

  const subscription = getSubscriptionById(subId);

  if (!subscription) {
    return (
      <PageContainer className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Subscriptions", href: "/subscriptions" },
            { label: "Not Found" },
          ]}
        />
        <SurfaceCard className="bg-surface p-0">
          <EmptyState
            icon={CreditCard}
            title="Subscription not found"
            description={`No demo subscription matches ID "${subId}".`}
            action={
              <Link
                href="/subscriptions"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground hover:bg-surface-muted"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Subscriptions
              </Link>
            }
          />
        </SurfaceCard>
      </PageContainer>
    );
  }

  const customer = getCustomerById(subscription.customerId);
  const relatedPayments = getPaymentsBySubscriptionId(subscription.id);
  const subscriptionAuditLogs = getActivityLogsBySubscriptionId(subscription.id);
  const financials = computeSubscriptionFinancials(
    subscription,
    paymentRecords,
    refundRecords,
  );

  return (
    <PageContainer className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Subscriptions", href: "/subscriptions" },
            { label: subscription.id },
          ]}
        />
        <Link
          href="/subscriptions"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Subscriptions
        </Link>
      </div>

      {/* Header */}
      <SurfaceCard className="bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {subscription.planName}
              </h1>
              <span className="font-mono text-xs text-muted-foreground">
                {subscription.id}
              </span>
              <StatusTag
                variant={SUBSCRIPTION_LIFECYCLE_VARIANTS[subscription.status]}
              >
                {SUBSCRIPTION_LIFECYCLE_LABELS[subscription.status]}
              </StatusTag>
            </div>
            <p className="text-sm text-muted-foreground">
              {customer ? (
                <>
                  <Link
                    href={`/customers/${customer.id}`}
                    className="font-medium text-foreground hover:text-brand hover:underline"
                  >
                    {customer.ownerName}
                  </Link>{" "}
                  · {customer.businessName}
                </>
              ) : (
                subscription.customerId
              )}{" "}
              · {SUBSCRIPTION_BILLING_CYCLE_LABELS[subscription.billingCycle]}
            </p>
            <p className="text-xs text-muted-foreground">
              Start: {formatShortDate(subscription.startDate)} · Renewal:{" "}
              {subscription.renewalDate
                ? formatShortDate(subscription.renewalDate)
                : "Not scheduled"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/payments?record=1&customer=${subscription.customerId}&subscription=${subscription.id}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-medium text-white hover:bg-brand-hover"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Record Payment
            </Link>
            {subscription.status !== "active" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPendingStatus("active")}
              >
                Activate Subscription
              </Button>
            ) : null}
            {subscription.status === "active" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPendingStatus("expired")}
              >
                Mark Expired
              </Button>
            ) : null}
            {subscription.status !== "cancelled" ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setPendingStatus("cancelled")}
              >
                Cancel
              </Button>
            ) : null}
          </div>
        </div>
      </SurfaceCard>

      {/* Financial Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: "Plan Value", value: financials.totalDueInr },
          { label: "Verified Net Paid", value: financials.netPaidInr },
          { label: "Pending Verification", value: financials.pendingPaidInr },
          { label: "Refunded", value: financials.refundedInr },
          { label: "Outstanding Balance", value: financials.outstandingInr },
        ].map((metric) => (
          <SurfaceCard key={metric.label} className="bg-surface p-4">
            <span className="text-xs text-muted-foreground">{metric.label}</span>
            <p className="mt-1.5 font-mono text-lg font-semibold text-foreground tabular-nums">
              {formatINR(metric.value)}
            </p>
          </SurfaceCard>
        ))}
      </div>

      <SurfaceCard className="flex items-start gap-2.5 bg-surface px-4 py-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
        <span>
          Payment verification and subscription activation are separate actions.
          Verifying a payment in Payments &amp; Revenue updates the verified paid
          and outstanding balances here without silently activating or renewing
          this subscription.
        </span>
      </SurfaceCard>

      {/* Related Payment History */}
      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">
            Payment History ({relatedPayments.length})
          </h2>
          <Link
            href={`/payments?customer=${subscription.customerId}`}
            className="text-xs font-medium text-brand hover:underline"
          >
            View in Payments Ledger
          </Link>
        </div>

        {relatedPayments.length === 0 ? (
          <div className="px-5 py-6 text-xs text-muted-foreground">
            No payments recorded for this subscription yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-surface text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Payment ID</th>
                  <th className="px-5 py-3 font-medium">Invoice</th>
                  <th className="px-5 py-3 font-medium">Method</th>
                  <th className="px-5 py-3 font-medium">Reference</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 text-right font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {relatedPayments.map((pay) => (
                  <tr
                    key={pay.id}
                    className="bg-surface hover:bg-surface-muted/60"
                  >
                    <td className="px-5 py-3 font-mono font-medium text-brand">
                      <Link
                        href={`/payments/${pay.id}`}
                        className="hover:underline"
                      >
                        {pay.id}
                      </Link>
                    </td>
                    <td className="px-5 py-3 font-mono text-muted-foreground">
                      {pay.invoiceRef}
                    </td>
                    <td className="px-5 py-3 text-foreground">
                      {PAYMENT_METHOD_LABELS[pay.method]}
                    </td>
                    <td className="px-5 py-3 font-mono text-muted-foreground">
                      {pay.transactionRef || "—"}
                    </td>
                    <td className="px-5 py-3 font-mono text-muted-foreground">
                      {formatShortDate(pay.paymentDate)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-foreground tabular-nums">
                      {formatINR(pay.amountInr)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusTag variant={PAYMENT_STATUS_VARIANTS[pay.status]}>
                        {PAYMENT_STATUS_LABELS[pay.status]}
                      </StatusTag>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>

      <EntityActivitySection
        title="Subscription Activity History"
        subtitle="Audit events for this subscription, linked payments, renewals, and refunds (demo records)."
        logs={subscriptionAuditLogs}
        viewAllHref={`/activity-logs?subscription=${encodeURIComponent(subscription.id)}`}
        emptyTitle="No subscription activity recorded yet"
        emptyDescription="Status updates, renewals, and payment events linked to this subscription will appear here."
      />

      <ConfirmDialog
        open={Boolean(pendingStatus)}
        title={`Change subscription status to ${pendingStatus ? SUBSCRIPTION_LIFECYCLE_LABELS[pendingStatus] : ""}?`}
        description="This explicitly updates the subscription lifecycle state. Historical payment and refund records remain completely preserved."
        confirmLabel="Update Status"
        confirmVariant={pendingStatus === "cancelled" ? "danger" : "primary"}
        onConfirm={() => {
          if (pendingStatus) {
            updateSubscriptionStatus(subscription.id, pendingStatus);
          }
        }}
        onClose={() => setPendingStatus(null)}
      />
    </PageContainer>
  );
}
