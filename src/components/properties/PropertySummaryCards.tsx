import {
  BedDouble,
  Building2,
  CheckCircle2,
  DoorOpen,
  Home,
  PauseCircle,
  Users,
  type LucideIcon,
} from "lucide-react";
import { SurfaceCard } from "@/components/ui";
import { formatCount } from "@/lib";
import type { PropertySummary } from "@/types";

interface PropertySummaryCardsProps {
  summary: PropertySummary;
}

interface SummaryItem {
  id: string;
  label: string;
  value: number;
  note: string;
  icon: LucideIcon;
}

export function PropertySummaryCards({ summary }: PropertySummaryCardsProps) {
  const cards: SummaryItem[] = [
    {
      id: "total",
      label: "Total Properties",
      value: summary.totalProperties,
      note: "Demo · All buildings",
      icon: Home,
    },
    {
      id: "active",
      label: "Active Properties",
      value: summary.activeProperties,
      note: "Demo · Operating",
      icon: CheckCircle2,
    },
    {
      id: "inactive",
      label: "Inactive Properties",
      value: summary.inactiveProperties,
      note: "Demo · Paused",
      icon: PauseCircle,
    },
    {
      id: "rooms",
      label: "Total Rooms",
      value: summary.totalRooms,
      note: "Demo · Registered",
      icon: DoorOpen,
    },
    {
      id: "beds",
      label: "Total Beds",
      value: summary.totalBeds,
      note: "Demo · Capacity",
      icon: BedDouble,
    },
    {
      id: "occupied",
      label: "Occupied Beds",
      value: summary.occupiedBeds,
      note: "Demo · In use",
      icon: Users,
    },
    {
      id: "available",
      label: "Available Beds",
      value: summary.availableBeds,
      note: "Demo · Vacant",
      icon: Building2,
    },
  ];

  return (
    <section aria-label="Property summary metrics">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <SurfaceCard key={card.id} className="bg-surface p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[12px] font-medium leading-tight text-muted-foreground">
                  {card.label}
                </span>
                <Icon
                  className="h-3.5 w-3.5 shrink-0 text-subtle-foreground"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2.5 text-2xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
                {formatCount(card.value)}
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
