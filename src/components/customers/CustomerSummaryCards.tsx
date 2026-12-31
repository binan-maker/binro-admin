import {
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  PauseCircle,
  type LucideIcon,
} from "lucide-react";
import { SurfaceCard } from "@/components/ui";
import type { CustomerSummary } from "@/types";

interface CustomerSummaryCardsProps {
  summary: CustomerSummary;
}

interface SummaryCardItem {
  id: string;
  label: string;
  value: number;
  note: string;
  icon: LucideIcon;
}

export function CustomerSummaryCards({ summary }: CustomerSummaryCardsProps) {
  const cards: SummaryCardItem[] = [
    {
      id: "total",
      label: "Total Customers",
      value: summary.totalCustomers,
      note: "Demo · Registered owners",
      icon: Building2,
    },
    {
      id: "active",
      label: "Active Customers",
      value: summary.activeCustomers,
      note: "Demo · Account active",
      icon: CheckCircle2,
    },
    {
      id: "inactive",
      label: "Inactive Customers",
      value: summary.inactiveCustomers,
      note: "Demo · Account paused",
      icon: PauseCircle,
    },
    {
      id: "active-subs",
      label: "Active Subscriptions",
      value: summary.activeSubscriptions,
      note: "Demo · Active BinRo plans",
      icon: CreditCard,
    },
    {
      id: "pending-onboarding",
      label: "Pending Onboarding",
      value: summary.pendingOnboarding,
      note: "Demo · Needs completion",
      icon: Clock,
    },
  ];

  return (
    <section aria-label="Customer summary metrics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <SurfaceCard key={card.id} className="bg-surface p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[12.5px] font-medium text-muted-foreground">
                  {card.label}
                </span>
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground"
                  aria-hidden="true"
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
                {card.value}
              </p>
              <p className="mt-2 text-[11px] text-subtle-foreground">
                {card.note}
              </p>
            </SurfaceCard>
          );
        })}
      </div>
    </section>
  );
}
