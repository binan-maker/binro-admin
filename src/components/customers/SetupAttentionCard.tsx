"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { StatusTag, SurfaceCard } from "@/components/ui";
import { SETUP_STATUS_LABELS, SETUP_STATUS_VARIANTS } from "@/lib";
import type { Customer, CustomerSetupSummary } from "@/types";

interface SetupAttentionCardProps {
  customers: readonly Customer[];
  setupSummaries: ReadonlyMap<string, CustomerSetupSummary>;
}

export function SetupAttentionCard({
  customers,
  setupSummaries,
}: SetupAttentionCardProps) {
  const incompleteItems = customers
    .map((customer) => ({
      customer,
      setup: setupSummaries.get(customer.id),
    }))
    .filter(
      (
        item,
      ): item is { customer: Customer; setup: CustomerSetupSummary } =>
        Boolean(item.setup && item.setup.status !== "setup_complete"),
    );

  return (
    <section id="setup-attention" aria-label="Setup Attention">
      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
          <h2 className="text-sm font-semibold text-foreground">
            Setup Attention
          </h2>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {incompleteItems.length}{" "}
            {incompleteItems.length === 1 ? "customer" : "customers"}
          </span>
        </div>

        {incompleteItems.length === 0 ? (
          <div className="flex items-center gap-2.5 px-5 py-6 text-sm text-muted-foreground">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <span>All customers have completed property setup.</span>
          </div>
        ) : (
          <ul className="divide-y divide-border/70">
            {incompleteItems.map(({ customer, setup }) => (
              <li
                key={customer.id}
                className="flex flex-col gap-2.5 px-4 py-3 transition-colors hover:bg-[#f7f9fc] sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="text-[13.5px] font-medium text-foreground transition-colors hover:text-brand"
                    >
                      {customer.ownerName}
                    </Link>
                    <span className="truncate text-xs text-muted-foreground">
                      {customer.businessName}
                    </span>
                  </div>
                  {setup.primaryIncompletePropertyName ? (
                    <p className="mt-0.5 truncate text-xs text-subtle-foreground">
                      {setup.primaryIncompletePropertyName}
                      {setup.incompletePropertiesCount > 1
                        ? ` +${setup.incompletePropertiesCount - 1} more`
                        : ""}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <StatusTag variant={SETUP_STATUS_VARIANTS[setup.status]}>
                    {SETUP_STATUS_LABELS[setup.status]}
                  </StatusTag>
                  <Link
                    href={`/customers/${customer.id}`}
                    className="inline-flex h-7 items-center rounded-md px-2 text-xs font-medium text-brand transition-colors hover:bg-brand-subtle"
                  >
                    View
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SurfaceCard>
    </section>
  );
}
