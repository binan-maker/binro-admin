import {
  AlertCircle,
  Building2,
  CheckCircle2,
  CreditCard,
  PauseCircle,
  type LucideIcon,
} from "lucide-react";
import type { CustomerSummary } from "@/types";

interface CustomerSummaryCardsProps {
  summary: CustomerSummary;
}

interface SummaryCardItem {
  id: string;
  label: string;
  value: number;
  icon: LucideIcon;
}

export function CustomerSummaryCards({ summary }: CustomerSummaryCardsProps) {
  const cards: SummaryCardItem[] = [
    {
      id: "total",
      label: "Total Customers",
      value: summary.totalCustomers,
      icon: Building2,
    },
    {
      id: "active",
      label: "Active Customers",
      value: summary.activeCustomers,
      icon: CheckCircle2,
    },
    {
      id: "inactive",
      label: "Inactive Customers",
      value: summary.inactiveCustomers,
      icon: PauseCircle,
    },
    {
      id: "active-subs",
      label: "Active Subscriptions",
      value: summary.activeSubscriptions,
      icon: CreditCard,
    },
    {
      id: "incomplete-setup",
      label: "Incomplete Setup",
      value: summary.incompleteSetup,
      icon: AlertCircle,
    },
  ];

  return (
    <section aria-label="Customer summary metrics">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="flex h-full flex-col justify-between rounded-xl border border-border bg-surface px-4 py-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-muted-foreground">
                  {card.label}
                </span>
                <Icon
                  className="h-3.5 w-3.5 shrink-0 text-subtle-foreground"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2.5 text-[26px] font-semibold leading-none tracking-tight text-foreground tabular-nums">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
