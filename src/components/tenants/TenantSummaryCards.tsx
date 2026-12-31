"use client";

import {
  BedDouble,
  CalendarClock,
  CheckCircle2,
  UserCheck,
  UserMinus,
  Users,
} from "lucide-react";
import { SurfaceCard } from "@/components/ui";
import type { TenantSummary } from "@/types";

interface TenantSummaryCardsProps {
  summary: TenantSummary;
}

export function TenantSummaryCards({ summary }: TenantSummaryCardsProps) {
  const cards = [
    { label: "Total Tenants", value: summary.totalTenants, icon: Users },
    { label: "Active Tenants", value: summary.activeTenants, icon: UserCheck },
    { label: "Inactive Tenants", value: summary.inactiveTenants, icon: UserMinus },
    { label: "Upcoming Move-outs", value: summary.upcomingMoveOuts, icon: CalendarClock },
    { label: "Available Beds", value: summary.availableBeds, icon: CheckCircle2 },
    { label: "Occupied Beds", value: summary.occupiedBeds, icon: BedDouble },
  ];

  return (
    <section aria-label="Tenant summary metrics">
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
