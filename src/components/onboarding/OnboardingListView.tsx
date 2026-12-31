"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Plus,
  RotateCcw,
} from "lucide-react";
import {
  Breadcrumbs,
  Button,
  EmptyState,
  Input,
  PageContainer,
  SearchInput,
  SectionHeading,
  Select,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  ONBOARDING_STAGE_LABELS,
  WORKFLOW_ONBOARDING_STATUS_LABELS,
  ONBOARDING_STATUS_OPTIONS,
  WORKFLOW_ONBOARDING_STATUS_VARIANTS,
  computeOnboardingProgress,
  computeOnboardingSummary,
  formatShortDate,
} from "@/lib";
import { useCustomers } from "@/components/customers";
import type { OnboardingSortField, OnboardingStatus } from "@/types";
import { OnboardingProgressBar } from "./OnboardingProgressBar";
import { OnboardingSummaryCards } from "./OnboardingSummaryCards";

const PAGE_SIZE = 10;

export function OnboardingListView() {
  const {
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
    onboardingRecords,
  } = useCustomers();

  const [query, setQuery] = useState("");
  const [customerFilter, setCustomerFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<OnboardingStatus | "all">(
    "all",
  );
  const [createdFrom, setCreatedFrom] = useState("");
  const [sortField, setSortField] = useState<OnboardingSortField>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const entityCtx = useMemo(
    () => ({
      customers,
      properties: propertyRecords,
      floors,
      rooms,
      beds,
      tenants,
    }),
    [customers, propertyRecords, floors, rooms, beds, tenants],
  );

  const customerMap = useMemo(
    () => new Map(customers.map((c) => [c.id, c])),
    [customers],
  );
  const propertyMap = useMemo(
    () => new Map(propertyRecords.map((p) => [p.id, p])),
    [propertyRecords],
  );

  const summary = useMemo(
    () => computeOnboardingSummary(onboardingRecords),
    [onboardingRecords],
  );

  const enrichedRows = useMemo(() => {
    return onboardingRecords.map((record) => {
      const customer = customerMap.get(record.customerId);
      const property = record.propertyId
        ? propertyMap.get(record.propertyId)
        : undefined;
      const progress = computeOnboardingProgress(record, entityCtx);
      const importedTenants = property
        ? tenants.filter((t) => t.accommodation.propertyId === property.id).length
        : 0;

      return {
        record,
        customer,
        property,
        progress,
        totalRooms: property?.roomCount ?? 0,
        totalBeds: property?.totalBeds ?? 0,
        importedTenants,
      };
    });
  }, [onboardingRecords, customerMap, propertyMap, entityCtx, tenants]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedRows
      .filter((row) => {
        if (customerFilter !== "all" && row.record.customerId !== customerFilter) {
          return false;
        }
        if (statusFilter !== "all" && row.record.status !== statusFilter) {
          return false;
        }
        if (createdFrom && row.record.createdAt < createdFrom) {
          return false;
        }
        if (!q) return true;
        return (
          row.record.id.toLowerCase().includes(q) ||
          (row.customer?.ownerName.toLowerCase().includes(q) ?? false) ||
          (row.customer?.businessName.toLowerCase().includes(q) ?? false) ||
          (row.property?.name.toLowerCase().includes(q) ?? false) ||
          ONBOARDING_STAGE_LABELS[row.progress.currentStage]
            .toLowerCase()
            .includes(q)
        );
      })
      .sort((a, b) => {
        const mult = sortDir === "asc" ? 1 : -1;
        switch (sortField) {
          case "id":
            return a.record.id.localeCompare(b.record.id) * mult;
          case "customer":
            return (
              (a.customer?.ownerName ?? "").localeCompare(
                b.customer?.ownerName ?? "",
              ) * mult
            );
          case "property":
            return (
              (a.property?.name ?? "").localeCompare(b.property?.name ?? "") *
              mult
            );
          case "rooms":
            return (a.totalRooms - b.totalRooms) * mult;
          case "beds":
            return (a.totalBeds - b.totalBeds) * mult;
          case "tenants":
            return (a.importedTenants - b.importedTenants) * mult;
          case "progress":
            return (a.progress.percentage - b.progress.percentage) * mult;
          case "status":
            return a.record.status.localeCompare(b.record.status) * mult;
          case "createdAt":
          default:
            return a.record.createdAt.localeCompare(b.record.createdAt) * mult;
        }
      });
  }, [
    enrichedRows,
    query,
    customerFilter,
    statusFilter,
    createdFrom,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRows = filteredRows.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const toggleSort = (field: OnboardingSortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
    setPage(1);
  };

  const hasFilters =
    Boolean(query.trim()) ||
    customerFilter !== "all" ||
    statusFilter !== "all" ||
    Boolean(createdFrom);

  const clearFilters = () => {
    setQuery("");
    setCustomerFilter("all");
    setStatusFilter("all");
    setCreatedFrom("");
    setPage(1);
  };

  return (
    <PageContainer className="space-y-6">
      <div className="space-y-3">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Customer Onboarding" },
          ]}
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title="Customer Onboarding"
            description="Manage customer setup, property configuration and tenant onboarding from one place."
          />
          <Link
            href="/onboarding/new"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-brand px-4 text-sm font-medium text-brand-foreground transition-colors hover:bg-brand-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Onboarding
          </Link>
        </div>
      </div>

      {/* 6 Dynamic Summary Cards */}
      <OnboardingSummaryCards summary={summary} />

      {/* Filters */}
      <SurfaceCard className="space-y-3 bg-surface p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Search Onboarding
            </label>
            <SearchInput
              placeholder="ID, owner, business, property, stage..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Select
            label="Customer"
            value={customerFilter}
            onChange={(e) => {
              setCustomerFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Customers" },
              ...customers.map((c) => ({
                value: c.id,
                label: c.businessName,
              })),
            ]}
          />
          <Select
            label="Onboarding Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as OnboardingStatus | "all");
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Statuses" },
              ...ONBOARDING_STATUS_OPTIONS,
            ]}
          />
          <Input
            label="Created on or after"
            type="date"
            value={createdFrom}
            onChange={(e) => {
              setCreatedFrom(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
          <span className="font-mono tabular-nums">
            {filteredRows.length} onboarding record(s) · Onboarding status is
            independent of account &amp; subscription status.
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-medium text-brand hover:opacity-80"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear filters
            </button>
          ) : null}
        </div>
      </SurfaceCard>

      {/* Table & Mobile Cards */}
      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        {pagedRows.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No onboarding records found"
            description="Adjust your filters or start a new assisted customer onboarding workflow."
            action={
              <Link
                href="/onboarding/new"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-sm font-medium text-brand-foreground hover:bg-brand-hover"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                New Onboarding
              </Link>
            }
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[1160px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface text-xs font-medium text-muted-foreground">
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("id")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Onboarding ID
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("customer")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Customer / Owner
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3">Business Name</th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("property")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Property
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("rooms")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Rooms
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("beds")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Beds
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("tenants")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Tenants
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("progress")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Progress
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3">Current Stage</th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("status")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Status
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("createdAt")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Created
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pagedRows.map(
                    ({
                      record,
                      customer,
                      property,
                      progress,
                      totalRooms,
                      totalBeds,
                      importedTenants,
                    }) => (
                      <tr
                        key={record.id}
                        className="bg-surface transition-colors hover:bg-surface-muted/60"
                      >
                        <td className="px-4 py-3 font-mono text-xs font-medium text-foreground">
                          <Link
                            href={`/onboarding/${record.id}`}
                            className="hover:text-brand hover:underline"
                          >
                            {record.id}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-foreground">
                          {customer ? (
                            <Link
                              href={`/customers/${customer.id}`}
                              className="hover:text-brand hover:underline"
                            >
                              {customer.ownerName}
                            </Link>
                          ) : (
                            record.customerId
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {customer?.businessName ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-foreground">
                          {property ? (
                            <Link
                              href={`/properties/${property.id}`}
                              className="hover:text-brand hover:underline"
                            >
                              {property.name}
                            </Link>
                          ) : (
                            <span className="text-subtle-foreground">
                              Not linked
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                          {totalRooms}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                          {totalBeds}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                          {importedTenants}
                        </td>
                        <td className="px-4 py-3">
                          <OnboardingProgressBar
                            percentage={progress.percentage}
                            compact
                          />
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {ONBOARDING_STAGE_LABELS[progress.currentStage]}
                        </td>
                        <td className="px-4 py-3">
                          <StatusTag
                            variant={WORKFLOW_ONBOARDING_STATUS_VARIANTS[record.status]}
                          >
                            {WORKFLOW_ONBOARDING_STATUS_LABELS[record.status]}
                          </StatusTag>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                          {formatShortDate(record.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/onboarding/${record.id}`}
                            className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View Details
                          </Link>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-border lg:hidden">
              {pagedRows.map(
                ({
                  record,
                  customer,
                  property,
                  progress,
                  totalRooms,
                  totalBeds,
                  importedTenants,
                }) => (
                  <div key={record.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/onboarding/${record.id}`}
                          className="text-sm font-semibold text-foreground hover:text-brand"
                        >
                          {customer?.ownerName ?? record.customerId}
                        </Link>
                        <p className="font-mono text-xs text-muted-foreground">
                          {record.id} · {customer?.businessName ?? "—"}
                        </p>
                      </div>
                      <StatusTag
                        variant={WORKFLOW_ONBOARDING_STATUS_VARIANTS[record.status]}
                      >
                        {WORKFLOW_ONBOARDING_STATUS_LABELS[record.status]}
                      </StatusTag>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Property: {property?.name ?? "Not linked"} · {totalRooms}{" "}
                      rooms · {totalBeds} beds · {importedTenants} tenants
                    </p>
                    <OnboardingProgressBar percentage={progress.percentage} />
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        Stage: {ONBOARDING_STAGE_LABELS[progress.currentStage]}
                      </span>
                      <Link
                        href={`/onboarding/${record.id}`}
                        className="font-medium text-brand hover:underline"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                ),
              )}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
              <span className="font-mono tabular-nums">
                Page {safePage} of {totalPages} ({filteredRows.length} total)
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </SurfaceCard>
    </PageContainer>
  );
}
