"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { DEMO_ATTENTION_ITEMS } from "@/constants/demoOverview";
import { useCustomers } from "@/components/customers";
import { StatusTag, SurfaceCard } from "@/components/ui";
import {
  computeAllCustomerSetupSummaries,
  computeSupportTicketsSummary,
} from "@/lib";

export function AttentionRequiredCard() {
  const {
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
    paymentRecords,
    subscriptions,
    supportTickets,
  } = useCustomers();

  const setupSummaries = computeAllCustomerSetupSummaries(
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
  );
  const incompleteSetupCount = customers.filter((c) => {
    const setup = setupSummaries.get(c.id);
    return setup ? setup.status !== "setup_complete" : false;
  }).length;
  const noPropertyCount = customers.filter(
    (c) => setupSummaries.get(c.id)?.status === "property_not_created",
  ).length;

  const pendingUpiCount = paymentRecords.filter(
    (payment) =>
      payment.status === "pending_verification" && payment.method === "upi",
  ).length;
  const expiredSubscriptionsCount = subscriptions.filter(
    (sub) => sub.status === "expired",
  ).length;
  const supportSummary = computeSupportTicketsSummary(supportTickets);

  const items = DEMO_ATTENTION_ITEMS.map((item) => {
    if (item.id === "att-1") {
      return {
        ...item,
        countLabel: `${pendingUpiCount} ${pendingUpiCount === 1 ? "payment" : "payments"}`,
        statusLabel: pendingUpiCount === 0 ? "Clear" : "Needs review",
        variant:
          pendingUpiCount === 0 ? ("success" as const) : ("warning" as const),
      };
    }
    if (item.id === "att-3") {
      return {
        ...item,
        countLabel: `${expiredSubscriptionsCount} ${expiredSubscriptionsCount === 1 ? "plan" : "plans"}`,
        statusLabel: expiredSubscriptionsCount === 0 ? "Clear" : "Expired",
        variant:
          expiredSubscriptionsCount === 0
            ? ("success" as const)
            : ("error" as const),
      };
    }
    if (item.id === "att-4") {
      return {
        ...item,
        countLabel: `${supportSummary.activeOpen} ${supportSummary.activeOpen === 1 ? "ticket" : "tickets"}`,
        statusLabel:
          supportSummary.activeOpen === 0
            ? "Clear"
            : supportSummary.highPriorityActive > 0
              ? `${supportSummary.highPriorityActive} high priority`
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
      countLabel: `${incompleteSetupCount} ${incompleteSetupCount === 1 ? "customer" : "customers"}`,
      statusLabel:
        incompleteSetupCount === 0
          ? "Complete"
          : noPropertyCount > 0
            ? `${noPropertyCount} no property`
            : "Needs setup",
      variant:
        incompleteSetupCount === 0
          ? ("success" as const)
          : noPropertyCount > 0
            ? ("error" as const)
            : ("warning" as const),
    };
  });

  return (
    <SurfaceCard
      padded={false}
      className="flex flex-col overflow-hidden bg-surface"
    >
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-semibold text-foreground">
          Attention Required
        </h2>
      </div>

      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-surface-muted/60 focus-visible:bg-surface-muted/60 focus-visible:outline-none"
            >
              <div className="min-w-0 flex items-center gap-2.5">
                <p className="truncate text-sm font-medium text-foreground">
                  {item.title}
                </p>
                <StatusTag variant={item.variant}>
                  {item.statusLabel}
                </StatusTag>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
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
    </SurfaceCard>
  );
}
