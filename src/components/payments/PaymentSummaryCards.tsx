"use client";

import {
  AlertCircle,
  CalendarClock,
  Clock,
  IndianRupee,
  RotateCcw,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { PaymentsSummary } from "@/types";
import { SurfaceCard } from "@/components/ui";
import { cn, formatINR } from "@/lib";

interface PaymentSummaryCardsProps {
  summary: PaymentsSummary;
}

interface CardItem {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tone: "default" | "brand" | "success" | "warning" | "error";
}

const TONE_ICON_CLASSES: Record<CardItem["tone"], string> = {
  default: "border-border bg-surface text-muted-foreground",
  brand: "border-brand-border bg-brand-subtle text-brand",
  success: "border-success/20 bg-success/5 text-success",
  warning: "border-warning/25 bg-warning/5 text-warning",
  error: "border-error/25 bg-error/5 text-error",
};

export function PaymentSummaryCards({ summary }: PaymentSummaryCardsProps) {
  const cards: readonly CardItem[] = [
    {
      label: "Total Revenue Received",
      value: formatINR(summary.totalRevenueReceived),
      hint: `Net verified (${formatINR(summary.grossVerifiedRevenue)} gross)`,
      icon: IndianRupee,
      tone: "success",
    },
    {
      label: "Received This Month",
      value: formatINR(summary.receivedThisMonth),
      hint: "Verified net revenue this month",
      icon: Wallet,
      tone: "brand",
    },
    {
      label: "Pending Payments",
      value: formatINR(summary.pendingPaymentsAmount),
      hint: `${summary.pendingPaymentsCount} awaiting manual verification`,
      icon: Clock,
      tone: summary.pendingPaymentsCount > 0 ? "warning" : "default",
    },
    {
      label: "Overdue Payments",
      value: formatINR(summary.overduePaymentsAmount),
      hint: `${summary.overduePaymentsCount} unverified past due date`,
      icon: AlertCircle,
      tone: summary.overduePaymentsCount > 0 ? "error" : "default",
    },
    {
      label: "Total Refunded",
      value: formatINR(summary.totalRefunded),
      hint: `${summary.refundCount} recorded refund${summary.refundCount === 1 ? "" : "s"}`,
      icon: RotateCcw,
      tone: "default",
    },
    {
      label: "Outstanding Amount",
      value: formatINR(summary.outstandingAmount),
      hint: "Across non-cancelled subscriptions",
      icon: CalendarClock,
      tone: summary.outstandingAmount > 0 ? "warning" : "default",
    },
  ];

  return (
    <section aria-label="Payments and revenue summary">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <SurfaceCard key={card.label} className="bg-surface p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {card.label}
                </span>
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border",
                    TONE_ICON_CLASSES[card.tone],
                  )}
                  aria-hidden="true"
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
              </div>
              <p className="mt-2.5 text-xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
                {card.value}
              </p>
              <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
                {card.hint}
              </p>
            </SurfaceCard>
          );
        })}
      </div>
    </section>
  );
}
