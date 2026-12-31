"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, RefreshCw } from "lucide-react";
import type { ReportCategoryKey, ReportFilters } from "@/types";
import { useCustomers } from "@/components/customers";
import { Button, DateRangePicker, PageContainer } from "@/components/ui";
import { useMounted } from "@/hooks";
import {
  DEFAULT_REPORT_FILTERS,
  DEMO_REFERENCE_DATE,
  REPORT_CATEGORIES,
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

const TAB_LABELS: Record<ReportCategoryKey, string> = {
  overview: "Business Overview",
  customers: "Customers",
  properties: "Properties",
  tenants: "Tenants",
  subscriptions: "Subscriptions",
  revenue: "Revenue",
  support: "Support",
};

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

  const activeCustomRange = useMemo(
    () => ({
      startDate: filters.customStart || "2026-01-01",
      endDate: filters.customEnd || referenceDateIso,
    }),
    [filters.customStart, filters.customEnd, referenceDateIso],
  );

  const dateRange = useMemo(
    () =>
      resolveReportDateRange(
        filters.customStart && filters.customEnd ? "custom" : "all",
        filters.customStart,
        filters.customEnd,
        referenceDateIso,
      ),
    [filters.customStart, filters.customEnd, referenceDateIso],
  );

  // All 7 reports compute live from the single shared CustomersProvider store.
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
      floors,
      rooms,
      beds,
      tenants,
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
    setNoticeMessage("Filters reset.");
  };

  const handleRefresh = () => {
    setRefreshTick((n) => n + 1);
    setLastRefreshedAt(getNowTimestamp());
    setNoticeMessage("Refreshed.");
  };

  return (
    <PageContainer className="space-y-7 bg-background">
      {/* Print-only Header */}
      <div className="print-only border-b border-border pb-4">
        <h1 className="text-xl font-semibold text-foreground">
          BinRo Admin — {TAB_LABELS[activeCategoryMeta.key]}
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          {dateRange.label}
          {lastRefreshedAt ? ` · Refreshed ${lastRefreshedAt}` : ""}
        </p>
      </div>

      {/* Main Page Header */}
      <header className="no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Reports &amp; Analytics
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker
            value={activeCustomRange}
            onApply={(range) =>
              updateFilters({
                preset: "custom",
                customStart: range.startDate,
                customEnd: range.endDate,
              })
            }
            ariaLabel="Report date range"
          />

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            className="h-9 px-3"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </Button>

          <ExportReportMenu
            payload={exportPayload}
            onExported={(msg) => setNoticeMessage(msg)}
          />
        </div>
      </header>

      {/* Navigation Tabs + Compact Filters */}
      <div className="no-print space-y-4">
        <nav
          aria-label="Report categories"
          className="overflow-x-auto border-b border-border/80"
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
                    "relative whitespace-nowrap px-3.5 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "text-brand"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {TAB_LABELS[category.key]}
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

        <div className="flex flex-wrap items-center justify-between gap-3">
          <ReportFilterBar
            category={activeCategory}
            filters={filters}
            customers={customers}
            properties={propertyRecords}
            hasActiveFilters={hasActiveFilters}
            onChange={updateFilters}
            onReset={handleResetFilters}
          />

          {noticeMessage ? (
            <div className="flex items-center gap-1.5 text-xs font-medium text-success">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{noticeMessage}</span>
            </div>
          ) : null}
        </div>
      </div>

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
