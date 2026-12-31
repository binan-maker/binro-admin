"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import {
  PageContainer,
  SectionHeading,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import { useCustomers } from "@/components/customers";
import {
  SUBSCRIPTION_BILLING_CYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_VARIANTS,
  computeSubscriptionFinancials,
  formatINR,
  formatShortDate,
} from "@/lib";

export function SubscriptionsListView() {
  const { customers, subscriptions, paymentRecords, refundRecords } =
    useCustomers();
  const customerMap = new Map(customers.map((c) => [c.id, c]));

  return (
    <PageContainer className="space-y-6">
      <SectionHeading
        as="h1"
        title="Subscriptions"
        description="Manage BinRo customer subscriptions and review linked payment balances."
        action={
          <Link
            href="/payments"
            className="inline-flex h-9 items-center rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-foreground hover:bg-surface-muted"
          >
            Payments &amp; Revenue
          </Link>
        }
      />

      <SurfaceCard className="flex items-start gap-2.5 bg-surface px-4 py-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
        <span>
          Minimal shared subscription bridge connected to Stage 10 Payments &amp;
          Revenue. Activating, expiring, or cancelling a subscription is always
          an explicit manual action here — verifying a payment never alters
          subscription status automatically.
        </span>
      </SurfaceCard>

      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-xs font-medium text-muted-foreground">
                <th className="px-4 py-3">Subscription ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Plan &amp; Cycle</th>
                <th className="px-4 py-3 text-right">Plan Value</th>
                <th className="px-4 py-3 text-right">Verified Net</th>
                <th className="px-4 py-3 text-right">Outstanding</th>
                <th className="px-4 py-3">Renewal</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {subscriptions.map((sub) => {
                const customer = customerMap.get(sub.customerId);
                const fin = computeSubscriptionFinancials(
                  sub,
                  paymentRecords,
                  refundRecords,
                );
                return (
                  <tr
                    key={sub.id}
                    className="bg-surface hover:bg-surface-muted/60"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-medium text-brand">
                      <Link
                        href={`/subscriptions/${sub.id}`}
                        className="hover:underline"
                      >
                        {sub.id}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground">
                        {customer?.ownerName ?? sub.customerId}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {customer?.businessName ?? "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-medium text-foreground">{sub.planName}</p>
                      <p className="text-muted-foreground">
                        {SUBSCRIPTION_BILLING_CYCLE_LABELS[sub.billingCycle]}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-foreground tabular-nums">
                      {formatINR(fin.totalDueInr)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-foreground tabular-nums">
                      {formatINR(fin.netPaidInr)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-foreground tabular-nums">
                      {formatINR(fin.outstandingInr)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {sub.renewalDate ? formatShortDate(sub.renewalDate) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusTag
                        variant={SUBSCRIPTION_LIFECYCLE_VARIANTS[sub.status]}
                      >
                        {SUBSCRIPTION_LIFECYCLE_LABELS[sub.status]}
                      </StatusTag>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/subscriptions/${sub.id}`}
                        className="inline-flex h-8 items-center rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-muted hover:text-brand"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SurfaceCard>
    </PageContainer>
  );
}
