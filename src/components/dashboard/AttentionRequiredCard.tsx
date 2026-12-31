"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { DEMO_ATTENTION_ITEMS } from "@/constants/demoOverview";
import { useCustomers } from "@/components/customers";
import { StatusTag, SurfaceCard } from "@/components/ui";
import { computeSupportTicketsSummary } from "@/lib";

export function AttentionRequiredCard() {
  const { onboardingRecords, paymentRecords, supportTickets } = useCustomers();
  const incompleteOnboardingCount = onboardingRecords.filter(
    (record) => record.status !== "completed",
  ).length;
  const issueOnboardingCount = onboardingRecords.filter(
    (record) => record.status === "requires_attention",
  ).length;
  const pendingUpiCount = paymentRecords.filter(
    (payment) =>
      payment.status === "pending_verification" && payment.method === "upi",
  ).length;
  const supportSummary = computeSupportTicketsSummary(supportTickets);

  const items = DEMO_ATTENTION_ITEMS.map((item) => {
    if (item.id === "att-1") {
      return {
        ...item,
        countLabel: `${pendingUpiCount} ${pendingUpiCount === 1 ? "payment" : "payments"}`,
        statusLabel: pendingUpiCount === 0 ? "All verified" : "Needs review",
        variant:
          pendingUpiCount === 0 ? ("success" as const) : ("warning" as const),
      };
    }
    if (item.id === "att-4") {
      return {
        ...item,
        countLabel: `${supportSummary.activeOpen} ${supportSummary.activeOpen === 1 ? "ticket" : "tickets"}`,
        statusLabel:
          supportSummary.activeOpen === 0
            ? "All resolved"
            : supportSummary.highPriorityActive > 0
              ? `${supportSummary.highPriorityActive} high/urgent`
              : "Open",
        variant:
          supportSummary.activeOpen === 0
            ? ("success" as const)
            : supportSummary.highPriorityActive > 0
              ? ("error" as const)
              : ("warning" as const),
      };
    }
    if (item.id !== "att-2") return item;
    return {
      ...item,
      countLabel: `${incompleteOnboardingCount} ${incompleteOnboardingCount === 1 ? "record" : "records"}`,
      statusLabel:
        incompleteOnboardingCount === 0
          ? "All complete"
          : issueOnboardingCount > 0
            ? `${issueOnboardingCount} needs attention`
            : "In progress",
      variant:
        incompleteOnboardingCount === 0
          ? ("success" as const)
          : issueOnboardingCount > 0
            ? ("error" as const)
            : ("brand" as const),
    };
  });

  return (
    <SurfaceCard
      padded={false}
      className="flex flex-col overflow-hidden bg-surface"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Attention Required
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Follow-up items linked to live onboarding and sample modules
          </p>
        </div>
        <StatusTag>Demo</StatusTag>
      </div>

      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-muted/60 focus-visible:bg-surface-muted/60 focus-visible:outline-none"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-foreground">
                    {item.title}
                  </p>
                  <StatusTag variant={item.variant}>
                    {item.statusLabel}
                  </StatusTag>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-xs font-medium text-foreground tabular-nums">
                  {item.countLabel}
                </span>
                <ChevronRight
                  className="h-4 w-4 text-subtle-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground"
                  aria-hidden="true"
                />
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-auto border-t border-border bg-surface px-5 py-3 text-xs text-muted-foreground">
        Pending UPI, onboarding, and support ticket counts are live from shared demo state.
      </div>
    </SurfaceCard>
  );
}
