"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Inbox,
  LifeBuoy,
  MessageSquareDashed,
  type LucideIcon,
} from "lucide-react";
import type { SupportTicketsSummary } from "@/types";
import { SurfaceCard } from "@/components/ui";
import { cn } from "@/lib";

interface SupportSummaryCardsProps {
  summary: SupportTicketsSummary;
}

interface CardItem {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
  tone: "default" | "brand" | "warning" | "success" | "error";
}

const TONE_CLASSES: Record<CardItem["tone"], string> = {
  default: "border-border bg-surface text-muted-foreground",
  brand: "border-brand-border bg-brand-subtle text-brand",
  warning: "border-warning/25 bg-warning/5 text-warning",
  success: "border-success/20 bg-success/5 text-success",
  error: "border-error/25 bg-error/5 text-error",
};

export function SupportSummaryCards({ summary }: SupportSummaryCardsProps) {
  const cards: readonly CardItem[] = [
    {
      label: "Total Tickets",
      value: summary.total,
      hint: `${summary.closed} closed`,
      icon: LifeBuoy,
      tone: "default",
    },
    {
      label: "Open Tickets",
      value: summary.open,
      hint: `${summary.activeOpen} total active`,
      icon: Inbox,
      tone: summary.open > 0 ? "brand" : "default",
    },
    {
      label: "In Progress",
      value: summary.inProgress,
      hint: "Currently being worked on",
      icon: Clock,
      tone: summary.inProgress > 0 ? "warning" : "default",
    },
    {
      label: "Waiting for Customer",
      value: summary.waitingForCustomer,
      hint: "Awaiting customer response",
      icon: MessageSquareDashed,
      tone: "default",
    },
    {
      label: "Resolved",
      value: summary.resolved,
      hint: "Pending closure or reopen",
      icon: CheckCircle2,
      tone: "success",
    },
    {
      label: "High Priority",
      value: summary.highPriorityActive,
      hint: "Active High & Urgent only",
      icon: AlertTriangle,
      tone: summary.highPriorityActive > 0 ? "error" : "default",
    },
  ];

  return (
    <section aria-label="Support ticket summary">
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
                    TONE_CLASSES[card.tone],
                  )}
                  aria-hidden="true"
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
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
