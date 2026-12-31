"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Download, Info, LayoutList, ListFilter, X } from "lucide-react";
import type {
  ActivityActionType,
  ActivityCategory,
  ActivityLogFilters,
  ActivityLogRecord,
  ActivityModuleKey,
  ActivitySortField,
  SortDirection,
} from "@/types";
import { useCustomers } from "@/components/customers";
import { Button, PageContainer, StatusTag } from "@/components/ui";
import { useMounted } from "@/hooks";
import {
  DEMO_REFERENCE_DATE,
  EMPTY_ACTIVITY_FILTERS,
  cn,
  computeActivitySummary,
  exportActivityLogsCsv,
  filterActivityLogs,
  getTodayIsoDate,
  sortActivityLogs,
} from "@/lib";
import { ActivityDetailDrawer } from "./ActivityDetailDrawer";
import { ActivityFilterBar } from "./ActivityFilterBar";
import { ActivitySummaryCards } from "./ActivitySummaryCards";
import { ActivityTable } from "./ActivityTable";
import { ActivityTimeline } from "./ActivityTimeline";

const PAGE_SIZE = 12;

export function ActivityLogsPageView() {
  const mounted = useMounted();
  const searchParams = useSearchParams();
  const { activityLogs, adminUsers, canDo, notify } = useCustomers();

  const initialFilters = useMemo<ActivityLogFilters>(
    () => ({
      search: searchParams.get("search") ?? "",
      module: (searchParams.get("module") as "" | ActivityModuleKey) ?? "",
      category: (searchParams.get("category") as "" | ActivityCategory) ?? "",
      actionType: (searchParams.get("actionType") as "" | ActivityActionType) ?? "",
      actorAdminId: searchParams.get("admin") ?? "",
      dateFrom: searchParams.get("from") ?? "",
      dateTo: searchParams.get("to") ?? "",
      customerId: searchParams.get("customer") ?? "",
      propertyId: searchParams.get("property") ?? "",
      subscriptionId: searchParams.get("subscription") ?? "",
      paymentId: searchParams.get("payment") ?? "",
      ticketId: searchParams.get("ticket") ?? "",
    }),
    [searchParams],
  );

  const [filters, setFilters] = useState<ActivityLogFilters>(initialFilters);
  const [viewMode, setViewMode] = useState<"table" | "timeline">(
    searchParams.get("view") === "timeline" ? "timeline" : "table",
  );
  const [sortField, setSortField] = useState<ActivitySortField>("timestamp");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(1);
  const [selectedEntry, setSelectedEntry] = useState<ActivityLogRecord | null>(
    null,
  );

  const canExport = canDo("activity-logs", "export");
  const todayIso = mounted ? getTodayIsoDate() : DEMO_REFERENCE_DATE;

  const summary = useMemo(
    () => computeActivitySummary(activityLogs, todayIso),
    [activityLogs, todayIso],
  );

  const filteredLogs = useMemo(
    () => filterActivityLogs(activityLogs, filters),
    [activityLogs, filters],
  );

  const sortedLogs = useMemo(
    () => sortActivityLogs(filteredLogs, sortField, sortDirection),
    [filteredLogs, sortField, sortDirection],
  );

  const pagedLogs = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return sortedLogs.slice(start, start + PAGE_SIZE);
  }, [sortedLogs, page]);

  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some((value) => Boolean(value));
  }, [filters]);

  const scopedChips: { label: string; key: keyof ActivityLogFilters }[] = [
    ...(filters.customerId
      ? [{ label: `Customer: ${filters.customerId}`, key: "customerId" as const }]
      : []),
    ...(filters.propertyId
      ? [{ label: `Property: ${filters.propertyId}`, key: "propertyId" as const }]
      : []),
    ...(filters.subscriptionId
      ? [
          {
            label: `Subscription: ${filters.subscriptionId}`,
            key: "subscriptionId" as const,
          },
        ]
      : []),
    ...(filters.paymentId
      ? [{ label: `Payment: ${filters.paymentId}`, key: "paymentId" as const }]
      : []),
    ...(filters.ticketId
      ? [{ label: `Ticket: ${filters.ticketId}`, key: "ticketId" as const }]
      : []),
  ];

  const handleFilterChange = (patch: Partial<ActivityLogFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters(EMPTY_ACTIVITY_FILTERS);
    setPage(1);
  };

  const handleSort = (field: ActivitySortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection(field === "timestamp" ? "desc" : "asc");
    }
    setPage(1);
  };

  const handleExportCsv = () => {
    if (!canExport) return;
    if (sortedLogs.length === 0) {
      notify("No filtered activity logs to export.");
      return;
    }
    exportActivityLogsCsv(sortedLogs, "binro-admin-activity-logs.csv");
    notify(`Exported ${sortedLogs.length} filtered activity log(s) to CSV.`);
  };

  return (
    <PageContainer className="space-y-6 bg-background">
      {/* Page Header */}
      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Activity Logs &amp; Audit History
            </h1>
            <StatusTag variant="neutral">Frontend Demo History</StatusTag>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Centralized read-only history of administrative actions across
            customers, properties, rooms &amp; beds, tenants, onboarding,
            subscriptions, payments, support, and role permissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Activity view mode"
            className="inline-flex rounded-lg border border-border bg-surface p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                viewMode === "table"
                  ? "bg-brand text-white"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
              Table
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "timeline"}
              onClick={() => setViewMode("timeline")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                viewMode === "timeline"
                  ? "bg-brand text-white"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <ListFilter className="h-3.5 w-3.5" aria-hidden="true" />
              Timeline
            </button>
          </div>

          <Button
            variant="primary"
            size="sm"
            disabled={!canExport || sortedLogs.length === 0}
            title={
              !canExport
                ? "Your active role does not have permission to export activity logs."
                : "Export currently filtered logs to CSV"
            }
            onClick={handleExportCsv}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export Logs
          </Button>
        </div>
      </header>

      {/* Honest Frontend Demo Disclosure */}
      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-muted/60 px-4 py-3 text-xs text-muted-foreground">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-brand"
          aria-hidden="true"
        />
        <span>
          All records shown here are frontend demonstration logs stored in
          in-memory state and cannot be edited or deleted. They are{" "}
          <strong className="text-foreground">not</strong> tamper-proof
          security audit logs; production-grade append-only audit tracking will
          be built with the shared Supabase backend.
        </span>
      </div>

      {/* 6 Summary Cards */}
      <ActivitySummaryCards summary={summary} />

      {/* Active Scoped Entity Chips (when opened from Customer/Property/Subscription/Payment/Ticket) */}
      {scopedChips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-muted-foreground">
            Scoped filter:
          </span>
          {scopedChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => handleFilterChange({ [chip.key]: "" })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-brand-subtle px-2.5 py-1 font-mono text-xs font-medium text-brand hover:opacity-85"
            >
              {chip.label}
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : null}

      {viewMode === "table" ? (
        <>
          <ActivityFilterBar
            filters={filters}
            adminUsers={adminUsers}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
          />
          <ActivityTable
            items={pagedLogs}
            totalCount={sortedLogs.length}
            page={page}
            pageSize={PAGE_SIZE}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            onPageChange={setPage}
            onInspect={setSelectedEntry}
            onResetFilters={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </>
      ) : (
        <ActivityTimeline
          logs={filteredLogs}
          adminUsers={adminUsers}
          onInspect={setSelectedEntry}
        />
      )}

      <ActivityDetailDrawer
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
      />
    </PageContainer>
  );
}
