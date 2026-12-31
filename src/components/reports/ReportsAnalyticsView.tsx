"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Calendar, CheckCircle2, Info, RefreshCw } from "lucide-react";
import type {
  ReportCategoryKey,
  ReportDatePreset,
  ReportFilters,
} from "@/types";
import { useCustomers } from "@/components/customers";
import { Button, Input, PageContainer, Select, StatusTag } from "@/components/ui";
import { useMounted } from "@/hooks";
import {
  DEFAULT_REPORT_FILTERS,
  DEMO_REFERENCE_DATE,
  REPORT_CATEGORIES,
  REPORT_DATE_PRESET_OPTIONS,
  cn,
  computeBusinessOverviewReport,
  computeCustomerReport,
  computePropertyReport,
  computeRevenueReport,
  computeSubscriptionReport,
  computeSupportReport,
  computeTenantReport,
  getExportPayloadForCategory,
  getNowTimestamp,
  getTodayIsoDate,
  resolveReportDateRange,
} from "@/lib";
import { ExportReportMenu } from "./ExportReportMenu";
import { ReportFilterBar } from "./ReportFilterBar";
import { BusinessOverviewReportView } from "./BusinessOverviewReportView";
import { CustomerReportView } from "./CustomerReportView";
import { PropertyReportView } from "./PropertyReportView";
import { TenantReportView } from "./TenantReportView";
import { SubscriptionReportView } from "./SubscriptionReportView";
import { RevenueReportView } from "./RevenueReportView";
import { SupportReportView } from "./SupportReportView";

const VALID_CATEGORY_KEYS = new Set<ReportCategoryKey>(
  REPORT_CATEGORIES.map((c) => c.key),
);

export function ReportsAnalyticsView() {
  const searchParams = useSearchParams();
  const mounted = useMounted();
  const {
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
    subscriptions,
    paymentRecords,
    refundRecords,
    supportTickets,
    supportAdmins,
  } = useCustomers();

  const initialTab = searchParams.get("tab") as ReportCategoryKey | null;
  const [activeCategory, setActiveCategory] = useState<ReportCategoryKey>(
    initialTab && VALID_CATEGORY_KEYS.has(initialTab) ? initialTab : "overview",
  );
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT_REPORT_FILTERS);
  const [refreshTick, setRefreshTick] = useState(0);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const referenceDateIso = mounted ? getTodayIsoDate() : DEMO_REFERENCE_DATE;

  const dateRange = useMemo(
    () =>
      resolveReportDateRange(
        filters.preset,
        filters.customStart,
        filters.customEnd,
        referenceDateIso,
      ),
    [filters.preset, filters.customStart, filters.customEnd, referenceDateIso],
  );

  // All 7 reports compute live from the single shared CustomersProvider store.
  // refreshTick allows manual re-computation feedback without inventing data.
  const computedReports = useMemo(() => {
    void refreshTick;
    const overview = computeBusinessOverviewReport({
      customers,
      properties: propertyRecords,
      floors,
      rooms,
      beds,
      tenants,
      subscriptions,
      payments: paymentRecords,
      refunds: refundRecords,
      tickets: supportTickets,
      filters,
      range: dateRange,
      referenceDateIso,
    });
    const customerReport = computeCustomerReport({
      customers,
      properties: propertyRecords,
      subscriptions,
      filters,
      range: dateRange,
      referenceDateIso,
    });
    const propertyReport = computePropertyReport({
      customers,
      properties: propertyRecords,
      floors,
      rooms,
      beds,
      filters,
      range: dateRange,
      referenceDateIso,
    });
    const tenantReport = computeTenantReport({
      customers,
      properties: propertyRecords,
      beds,
      tenants,
      filters,
      range: dateRange,
      referenceDateIso,
    });
    const subscriptionReport = computeSubscriptionReport({
      customers,
      properties: propertyRecords,
      subscriptions,
      filters,
      range: dateRange,
      referenceDateIso,
    });
    const revenueReport = computeRevenueReport({
      customers,
      properties: propertyRecords,
      payments: paymentRecords,
      refunds: refundRecords,
      filters,
      range: dateRange,
      referenceDateIso,
    });
    const supportReport = computeSupportReport({
      customers,
      properties: propertyRecords,
      tickets: supportTickets,
      admins: supportAdmins,
      filters,
      range: dateRange,
      referenceDateIso,
    });

    return {
      overview,
      customerReport,
      propertyReport,
      tenantReport,
      subscriptionReport,
      revenueReport,
      supportReport,
    };
  }, [
    refreshTick,
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
    subscriptions,
    paymentRecords,
    refundRecords,
    supportTickets,
    supportAdmins,
    filters,
    dateRange,
    referenceDateIso,
  ]);

  const activeCategoryMeta =
    REPORT_CATEGORIES.find((c) => c.key === activeCategory) ??
    REPORT_CATEGORIES[0];

  const exportPayload = useMemo(
    () =>
      getExportPayloadForCategory({
        category: activeCategory,
        ...computedReports,
      }),
    [activeCategory, computedReports],
  );

  const hasActiveFilters =
    filters.preset !== "all" ||
    Boolean(filters.customStart) ||
    Boolean(filters.customEnd) ||
    Boolean(filters.customerId) ||
    Boolean(filters.propertyId) ||
    Boolean(filters.subscriptionStatus) ||
    Boolean(filters.paymentStatus) ||
    Boolean(filters.paymentMethod) ||
    Boolean(filters.ticketStatus) ||
    Boolean(filters.ticketPriority);

  const updateFilters = (patch: Partial<ReportFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_REPORT_FILTERS);
    setNoticeMessage("All report filters reset.");
  };

  const handleRefresh = () => {
    setRefreshTick((n) => n + 1);
    setLastRefreshedAt(getNowTimestamp());
    setNoticeMessage("Reports refreshed from live workspace data.");
  };

  return (
    <PageContainer className="space-y-6 bg-background">
      {/* Print-only Executive Header */}
      <div className="print-only border-b border-border pb-4">
        <h1 className="text-xl font-semibold text-foreground">
          BinRo Admin — {activeCategoryMeta.label}
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Date Range: {dateRange.label} · Demonstration data derived from shared platform records
          {lastRefreshedAt ? ` · Refreshed ${lastRefreshedAt}` : ""}
        </p>
      </div>

      {/* Main Page Header */}
      <header className="no-print flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Reports &amp; Analytics
            </h1>
            <StatusTag variant="neutral">Demonstration data</StatusTag>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Analyze platform growth, property capacity, tenants, subscriptions, verified
            BinRo revenue, and support performance from one unified dataset.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-[168px]">
            <Select
              aria-label="Report date range"
              value={filters.preset}
              options={REPORT_DATE_PRESET_OPTIONS}
              onChange={(e) =>
                updateFilters({
                  preset: e.target.value as ReportDatePreset,
                })
              }
            />
          </div>

          <Button variant="outline" size="md" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>

          <ExportReportMenu
            payload={exportPayload}
            onExported={(msg) => setNoticeMessage(msg)}
          />
        </div>
      </header>

      {/* Custom Date Range Inline Inputs */}
      {filters.preset === "custom" ? (
        <div className="no-print flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-4 shadow-subtle">
          <div className="flex items-center gap-2 self-center pr-2 text-xs font-medium text-muted-foreground">
            <Calendar className="h-4 w-4 text-brand" aria-hidden="true" />
            Custom Date Range
          </div>
          <div className="w-[175px]">
            <Input
              label="From Date"
              type="date"
              value={filters.customStart}
              onChange={(e) => updateFilters({ customStart: e.target.value })}
            />
          </div>
          <div className="w-[175px]">
            <Input
              label="To Date"
              type="date"
              value={filters.customEnd}
              onChange={(e) => updateFilters({ customEnd: e.target.value })}
            />
          </div>
          <p className="self-center text-xs text-muted-foreground">
            Active boundary: <span className="font-medium text-foreground">{dateRange.label}</span>
          </p>
        </div>
      ) : null}

      {/* Feedback / Demo Data Notice */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-muted/60 px-4 py-2.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <Info className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
          All reports compute dynamically from shared Stage 4–11 demonstration records.
          {lastRefreshedAt ? ` Last refreshed: ${lastRefreshedAt}.` : ""}
        </span>
        {noticeMessage ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-success">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {noticeMessage}
          </span>
        ) : null}
      </div>

      {/* Category Tabs Navigation */}
      <nav
        aria-label="Report categories"
        className="no-print overflow-x-auto border-b border-border"
      >
        <div className="flex min-w-max items-center gap-1">
          {REPORT_CATEGORIES.map((category) => {
            const isActive = activeCategory === category.key;
            return (
              <button
                key={category.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveCategory(category.key);
                  setNoticeMessage(null);
                }}
                className={cn(
                  "relative whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "text-brand"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="hidden sm:inline">{category.label}</span>
                <span className="sm:hidden">{category.shortLabel}</span>
                {isActive ? (
                  <span
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active Category Description */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            {activeCategoryMeta.label}
          </h2>
          <p className="text-xs text-muted-foreground">
            {activeCategoryMeta.description}
          </p>
        </div>
        <StatusTag variant="brand">{dateRange.label}</StatusTag>
      </div>

      {/* Contextual Filters */}
      <ReportFilterBar
        category={activeCategory}
        filters={filters}
        customers={customers}
        properties={propertyRecords}
        hasActiveFilters={hasActiveFilters}
        onChange={updateFilters}
        onReset={handleResetFilters}
      />

      {/* Active Report Content */}
      {activeCategory === "overview" ? (
        <BusinessOverviewReportView
          report={computedReports.overview}
          rangeLabel={dateRange.label}
        />
      ) : activeCategory === "customers" ? (
        <CustomerReportView
          report={computedReports.customerReport}
          rangeLabel={dateRange.label}
        />
      ) : activeCategory === "properties" ? (
        <PropertyReportView report={computedReports.propertyReport} />
      ) : activeCategory === "tenants" ? (
        <TenantReportView report={computedReports.tenantReport} />
      ) : activeCategory === "subscriptions" ? (
        <SubscriptionReportView
          report={computedReports.subscriptionReport}
          rangeLabel={dateRange.label}
        />
      ) : activeCategory === "revenue" ? (
        <RevenueReportView
          report={computedReports.revenueReport}
          rangeLabel={dateRange.label}
        />
      ) : (
        <SupportReportView report={computedReports.supportReport} />
      )}
    </PageContainer>
  );
}
