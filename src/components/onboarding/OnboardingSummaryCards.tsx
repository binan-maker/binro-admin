"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { SurfaceCard } from "@/components/ui";
import type { OnboardingSummary } from "@/types";

interface OnboardingSummaryCardsProps {
  summary: OnboardingSummary;
}

export function OnboardingSummaryCards({
  summary,
}: OnboardingSummaryCardsProps) {
  const cards = [
    { label: "Total Onboarding", value: summary.total, icon: ClipboardList },
    { label: "Not Started", value: summary.notStarted, icon: Clock },
    { label: "In Progress", value: summary.inProgress, icon: Loader2 },
    {
      label: "Awaiting Verification",
      value: summary.awaitingVerification,
      icon: ShieldCheck,
    },
    { label: "Completed", value: summary.completed, icon: CheckCircle2 },
    { label: "Onboarding Issues", value: summary.issues, icon: AlertTriangle },
  ];

  return (
    <section aria-label="Onboarding summary metrics">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <SurfaceCard key={card.label} className="bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium text-muted-foreground">
                  {card.label}
                </span>
                <Icon
                  className="h-3.5 w-3.5 shrink-0 text-subtle-foreground"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                {card.value}
              </p>
            </SurfaceCard>
          );
        })}
      </div>
    </section>
  );
}
