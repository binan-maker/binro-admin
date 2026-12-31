"use client";

import {
  BedDouble,
  Building2,
  CheckCircle2,
  DoorOpen,
  Layers,
  Users,
  Wrench,
} from "lucide-react";
import { SurfaceCard } from "@/components/ui";
import type { RoomsBedsSummary } from "@/types";

interface RoomsBedsSummaryCardsProps {
  summary: RoomsBedsSummary;
}

export function RoomsBedsSummaryCards({ summary }: RoomsBedsSummaryCardsProps) {
  const cards = [
    { label: "Total Properties", value: summary.totalProperties, icon: Building2 },
    { label: "Total Floors", value: summary.totalFloors, icon: Layers },
    { label: "Total Rooms", value: summary.totalRooms, icon: DoorOpen },
    { label: "Total Beds", value: summary.totalBeds, icon: BedDouble },
    { label: "Occupied Beds", value: summary.occupiedBeds, icon: Users },
    { label: "Available Beds", value: summary.availableBeds, icon: CheckCircle2 },
    { label: "Maintenance Beds", value: summary.maintenanceBeds, icon: Wrench },
  ];

  return (
    <section aria-label="Rooms and beds summary metrics">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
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
