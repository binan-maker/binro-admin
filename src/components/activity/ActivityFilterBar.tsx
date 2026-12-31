"use client";

import { RotateCcw } from "lucide-react";
import type {
  ActivityActionType,
  ActivityCategory,
  ActivityLogFilters,
  ActivityModuleKey,
  AdminUserRecord,
} from "@/types";
import { Button, Input, SearchInput, Select, SurfaceCard } from "@/components/ui";
import {
  ACTIVITY_ACTION_TYPE_OPTIONS,
  ACTIVITY_CATEGORY_OPTIONS,
  ACTIVITY_MODULE_OPTIONS,
} from "@/lib";

interface ActivityFilterBarProps {
  filters: ActivityLogFilters;
  adminUsers: readonly AdminUserRecord[];
  onChange: (next: Partial<ActivityLogFilters>) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

export function ActivityFilterBar({
  filters,
  adminUsers,
  onChange,
  onReset,
  hasActiveFilters,
}: ActivityFilterBarProps) {
  return (
    <SurfaceCard className="space-y-3 bg-surface p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        <SearchInput
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          onClear={() => onChange({ search: "" })}
          placeholder="Search ID, description, or admin..."
          className="lg:col-span-2"
        />
        <Select
          aria-label="Filter by module"
          value={filters.module}
          options={ACTIVITY_MODULE_OPTIONS}
          onChange={(e) =>
            onChange({ module: e.target.value as "" | ActivityModuleKey })
          }
        />
        <Select
          aria-label="Filter by category"
          value={filters.category}
          options={ACTIVITY_CATEGORY_OPTIONS}
          onChange={(e) =>
            onChange({ category: e.target.value as "" | ActivityCategory })
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Select
          aria-label="Filter by action type"
          value={filters.actionType}
          options={ACTIVITY_ACTION_TYPE_OPTIONS}
          onChange={(e) =>
            onChange({ actionType: e.target.value as "" | ActivityActionType })
          }
        />
        <Select
          aria-label="Filter by admin user"
          value={filters.actorAdminId}
          options={[
            { value: "", label: "All Admin Users" },
            ...adminUsers.map((u) => ({ value: u.id, label: u.name })),
          ]}
          onChange={(e) => onChange({ actorAdminId: e.target.value })}
        />
        <Input
          type="date"
          aria-label="Filter from date"
          value={filters.dateFrom}
          onChange={(e) => onChange({ dateFrom: e.target.value })}
        />
        <Input
          type="date"
          aria-label="Filter to date"
          value={filters.dateTo}
          onChange={(e) => onChange({ dateTo: e.target.value })}
        />
        <Button
          variant="outline"
          size="md"
          disabled={!hasActiveFilters}
          onClick={onReset}
          className="w-full"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Filters
        </Button>
      </div>
    </SurfaceCard>
  );
}
