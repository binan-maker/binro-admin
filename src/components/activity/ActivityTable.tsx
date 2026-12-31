"use client";

import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  History,
  IndianRupee,
  ShieldAlert,
} from "lucide-react";
import type {
  ActivityLogRecord,
  ActivitySortField,
  SortDirection,
} from "@/types";
import { Button, EmptyState, StatusTag, SurfaceCard } from "@/components/ui";
import {
  ACTIVITY_ACTION_TYPE_LABELS,
  ACTIVITY_ACTION_TYPE_VARIANTS,
  ACTIVITY_MODULE_LABELS,
  formatTicketDateTime,
  getActivityEntityHref,
} from "@/lib";

interface ActivityTableProps {
  items: readonly ActivityLogRecord[];
  totalCount: number;
  page: number;
  pageSize: number;
  sortField: ActivitySortField;
  sortDirection: SortDirection;
  onSort: (field: ActivitySortField) => void;
  onPageChange: (page: number) => void;
  onInspect: (entry: ActivityLogRecord) => void;
  onResetFilters?: () => void;
  hasActiveFilters?: boolean;
}

function SortIcon({
  active,
  direction,
}: {
  active: boolean;
  direction: SortDirection;
}) {
  if (!active) {
    return (
      <ArrowUpDown
        className="h-3.5 w-3.5 text-subtle-foreground"
        aria-hidden="true"
      />
    );
  }
  return direction === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
  );
}

export function ActivityTable({
  items,
  totalCount,
  page,
  pageSize,
  sortField,
  sortDirection,
  onSort,
  onPageChange,
  onInspect,
  onResetFilters,
  hasActiveFilters,
}: ActivityTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const start = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(totalCount, page * pageSize);

  const renderSortHeader = (label: string, field: ActivitySortField) => (
    <th className="px-4 py-3 font-medium">
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1 whitespace-nowrap text-left text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        {label}
        <SortIcon active={sortField === field} direction={sortDirection} />
      </button>
    </th>
  );

  if (items.length === 0) {
    return (
      <SurfaceCard className="bg-surface p-6">
        <EmptyState
          icon={History}
          title="No matching activity logs"
          description="Try adjusting your search query, module, admin user, or date range filters."
          action={
            hasActiveFilters && onResetFilters ? (
              <Button variant="outline" size="sm" onClick={onResetFilters}>
                Reset Filters
              </Button>
            ) : undefined
          }
        />
      </SurfaceCard>
    );
  }

  return (
    <SurfaceCard padded={false} className="overflow-hidden bg-surface">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[1040px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-surface">
              {renderSortHeader("Activity ID", "id")}
              {renderSortHeader("Action", "action")}
              <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                Description
              </th>
              {renderSortHeader("Performed By", "actorName")}
              {renderSortHeader("Module", "module")}
              {renderSortHeader("Related Record", "entityLabel")}
              {renderSortHeader("Date & Time", "timestamp")}
              {renderSortHeader("Action Type", "actionType")}
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                Details
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((entry) => {
              const href = getActivityEntityHref(entry);
              return (
                <tr
                  key={entry.id}
                  className="bg-surface transition-colors hover:bg-surface-muted/40"
                >
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono font-medium text-brand">
                    {entry.id}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 font-medium text-foreground">
                      {entry.severity === "financial" ? (
                        <IndianRupee
                          className="h-3.5 w-3.5 shrink-0 text-warning"
                          aria-label="Financial action"
                        />
                      ) : entry.severity === "security" ? (
                        <ShieldAlert
                          className="h-3.5 w-3.5 shrink-0 text-error"
                          aria-label="Security or permission event"
                        />
                      ) : null}
                      <span>{entry.action}</span>
                    </div>
                  </td>
                  <td className="max-w-[280px] px-4 py-3.5 text-muted-foreground">
                    <p className="line-clamp-2">{entry.description}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <Link
                      href={`/admin-users/${entry.actorAdminId}`}
                      className="font-medium text-foreground hover:text-brand hover:underline"
                    >
                      {entry.actorName}
                    </Link>
                    {entry.actorRoleName ? (
                      <p className="text-[11px] text-subtle-foreground">
                        {entry.actorRoleName}
                      </p>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-foreground">
                    {ACTIVITY_MODULE_LABELS[entry.module]}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    {href ? (
                      <Link
                        href={href}
                        className="font-medium text-brand hover:underline"
                      >
                        {entry.entityLabel}
                      </Link>
                    ) : (
                      <span className="font-medium text-foreground">
                        {entry.entityLabel}
                      </span>
                    )}
                    <p className="font-mono text-[11px] text-subtle-foreground">
                      {entry.entityId}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                    {formatTicketDateTime(entry.timestamp)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <StatusTag
                      variant={ACTIVITY_ACTION_TYPE_VARIANTS[entry.actionType]}
                    >
                      {ACTIVITY_ACTION_TYPE_LABELS[entry.actionType]}
                    </StatusTag>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onInspect(entry)}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      View
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile / Tablet Card List */}
      <ul className="divide-y divide-border lg:hidden">
        {items.map((entry) => {
          const href = getActivityEntityHref(entry);
          return (
            <li key={entry.id} className="space-y-2.5 bg-surface p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-brand">
                      {entry.id}
                    </span>
                    <StatusTag
                      variant={ACTIVITY_ACTION_TYPE_VARIANTS[entry.actionType]}
                    >
                      {ACTIVITY_ACTION_TYPE_LABELS[entry.actionType]}
                    </StatusTag>
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    {entry.action}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onInspect(entry)}
                >
                  View
                </Button>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {entry.description}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-subtle-foreground">
                <span>
                  {entry.actorName} · {ACTIVITY_MODULE_LABELS[entry.module]} ·{" "}
                  {href ? (
                    <Link href={href} className="text-brand hover:underline">
                      {entry.entityLabel}
                    </Link>
                  ) : (
                    entry.entityLabel
                  )}
                </span>
                <span className="font-mono tabular-nums">
                  {formatTicketDateTime(entry.timestamp)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
        <span>
          Showing <strong className="text-foreground">{start}</strong>–
          <strong className="text-foreground">{end}</strong> of{" "}
          <strong className="text-foreground">{totalCount}</strong> activities
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </Button>
          <span className="font-mono text-xs text-foreground tabular-nums">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </SurfaceCard>
  );
}
