"use client";

import {
  Activity,
  Clock,
  IndianRupee,
  ShieldAlert,
  UserCog,
  Users,
} from "lucide-react";
import type { ActivityLogSummary } from "@/types";
import { SurfaceCard } from "@/components/ui";

interface ActivitySummaryCardsProps {
  summary: ActivityLogSummary;
}

export function ActivitySummaryCards({ summary }: ActivitySummaryCardsProps) {
  const cards = [
    {
      label: "Total Activities",
      value: summary.totalActivities,
      icon: Activity,
      tone: "text-foreground",
    },
    {
      label: "Activities Today",
      value: summary.activitiesToday,
      icon: Clock,
      tone: "text-brand",
    },
    {
      label: "Admin Actions",
      value: summary.adminActions,
      icon: UserCog,
      tone: "text-foreground",
    },
    {
      label: "Customer-Related Actions",
      value: summary.customerRelatedActions,
      icon: Users,
      tone: "text-foreground",
    },
    {
      label: "Financial Actions",
      value: summary.financialActions,
      icon: IndianRupee,
      tone: "text-warning",
    },
    {
      label: "Security & Permission Changes",
      value: summary.securityPermissionChanges,
      icon: ShieldAlert,
      tone: "text-error",
    },
  ];

  return (
    <section
      aria-label="Activity log summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <SurfaceCard key={card.label} className="bg-surface p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium leading-snug text-muted-foreground">
                {card.label}
              </span>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-subtle-foreground">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
            <p
              className={`mt-2.5 text-2xl font-semibold tracking-tight tabular-nums ${card.tone}`}
            >
              {card.value}
            </p>
          </SurfaceCard>
        );
      })}
    </section>
  );
}
