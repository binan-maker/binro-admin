"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Info, RefreshCw } from "lucide-react";
import {
  DATE_RANGE_OPTIONS,
  DEMO_KPI_BY_RANGE,
  getMonthlySeriesForRange,
  type DateRangeKey,
} from "@/constants/demoOverview";
import { APP_CONFIG } from "@/constants";
import {
  Button,
  PageContainer,
  SectionHeading,
  Select,
  SurfaceCard,
} from "@/components/ui";
import { useMounted } from "@/hooks";
import { useCustomers } from "@/components/customers";
import {
  DEMO_REFERENCE_DATE,
  cn,
  computePaymentsSummary,
  computeRevenueAnalytics,
  computeSupportTicketsSummary,
  formatDashboardDate,
  formatINR,
  getTodayIsoDate,
} from "@/lib";
import { KpiGrid } from "./KpiGrid";
import { AnalyticsChartsSection } from "./AnalyticsChartsSection";
import { RecentActivityCard } from "./RecentActivityCard";
import { AttentionRequiredCard } from "./AttentionRequiredCard";

export function OverviewDashboard() {
  const mounted = useMounted();
  const { subscriptions, paymentRecords, refundRecords, supportTickets } =
    useCustomers();
  const [dateRange, setDateRange] = useState<DateRangeKey>("6m");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<string | null>(null);
  const refreshTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const selectedRangeOption =
    DATE_RANGE_OPTIONS.find((opt) => opt.value === dateRange) ??
    DATE_RANGE_OPTIONS[2];

  const todayIso = mounted ? getTodayIsoDate() : DEMO_REFERENCE_DATE;
  const mappedRevenueRange = dateRange === "30d" ? "3m" : dateRange;
  const paymentSummary = computePaymentsSummary(
    paymentRecords,
    refundRecords,
    subscriptions,
    todayIso,
  );
  const revenueAnalytics = computeRevenueAnalytics(
    paymentRecords,
    refundRecords,
    mappedRevenueRange,
    todayIso,
  );

  const supportSummary = computeSupportTicketsSummary(supportTickets);

  const kpiItems = DEMO_KPI_BY_RANGE[dateRange].map((item) => {
    if (item.id === "revenue") {
      return {
        ...item,
        value: formatINR(
          dateRange === "30d"
            ? paymentSummary.receivedThisMonth
            : revenueAnalytics.netRevenue,
        ),
        description: "Net verified BinRo subscription revenue (after refunds)",
        trend: `${formatINR(paymentSummary.totalRefunded)} refunded total`,
        trendTone: "positive" as const,
      };
    }
    if (item.id === "pending-payments") {
      return {
        ...item,
        value: String(paymentSummary.pendingPaymentsCount),
        description: "Subscription payments awaiting manual verification",
        trend: `${formatINR(paymentSummary.pendingPaymentsAmount)} excluded from revenue`,
        trendTone:
          paymentSummary.pendingPaymentsCount > 0
            ? ("attention" as const)
            : ("neutral" as const),
      };
    }
    if (item.id === "tickets") {
      return {
        ...item,
        value: String(supportSummary.activeOpen),
        description: "Active customer tickets (excludes resolved & closed)",
        trend: `${supportSummary.highPriorityActive} high/urgent priority`,
        trendTone:
          supportSummary.highPriorityActive > 0
            ? ("attention" as const)
            : ("neutral" as const),
      };
    }
    return item;
  });

  const baseMonthlyData = getMonthlySeriesForRange(dateRange);
  const monthlyData =
    dateRange === "30d"
      ? revenueAnalytics.series.slice(-2).map((point, idx) => ({
          ...(baseMonthlyData[idx] ?? baseMonthlyData[0]),
          month: point.label,
          revenue: point.netRevenue,
        }))
      : revenueAnalytics.series.map((point, idx) => ({
          ...(baseMonthlyData[idx] ?? {
            month: point.label,
            customers: 0,
            revenue: 0,
            properties: 0,
            tenants: 0,
          }),
          month: point.label,
          revenue: point.netRevenue,
        }));

  const currentDateText = useMemo(
    () => (mounted ? formatDashboardDate(new Date()) : ""),
    [mounted],
  );

  const handleRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);

    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }

    refreshTimerRef.current = window.setTimeout(() => {
      setIsRefreshing(false);
      setLastRefreshed(
        new Intl.DateTimeFormat("en-IN", {
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date()),
      );
      refreshTimerRef.current = null;
    }, 450);
  };

  return (
    <PageContainer className="space-y-6">
      {/* 1. Compact Page Header */}
      <SectionHeading
        as="h1"
        title="Overview"
        description="Monitor and manage the BinRo PG platform from one place."
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-[156px]">
              <Select
                aria-label="Analytics date range"
                value={dateRange}
                onChange={(event) =>
                  setDateRange(event.target.value as DateRangeKey)
                }
                options={DATE_RANGE_OPTIONS}
              />
            </div>

            <Button
              variant="outline"
              size="md"
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label="Refresh demo dashboard data"
            >
              <RefreshCw
                className={cn("h-4 w-4", isRefreshing && "animate-spin")}
                aria-hidden="true"
              />
              <span>{isRefreshing ? "Refreshing..." : "Refresh"}</span>
            </Button>
          </div>
        }
      />

      {/* 2. Welcome & Sample Data Context */}
      <SurfaceCard className="flex flex-col gap-3 bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-foreground">
              Welcome back, {APP_CONFIG.demoAdmin.name}
            </p>
            {lastRefreshed ? (
              <span className="text-xs text-subtle-foreground tabular-nums">
                · Demo data refreshed at {lastRefreshed}
              </span>
            ) : null}
          </div>
          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground sm:items-center">
            <Info
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand sm:mt-0"
              aria-hidden="true"
            />
            <span>
              Showing sample data only until live Supabase integration is
              completed. Subscription revenue excludes PG tenant rent.
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
          <CalendarDays
            className="h-4 w-4 text-subtle-foreground"
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">
            {currentDateText || "Current date"}
          </span>
        </div>
      </SurfaceCard>

      {/* 3. Eight KPI Cards */}
      <KpiGrid items={kpiItems} rangeLabel={selectedRangeOption.label} />

      {/* 4. Five Analytics Charts */}
      <AnalyticsChartsSection
        data={monthlyData}
        rangeLabel={selectedRangeOption.label}
      />

      {/* 5. Recent Activity & 6. Attention Required */}
      <section
        aria-label="Recent activity and attention required"
        className="grid grid-cols-1 gap-4 xl:grid-cols-2"
      >
        <RecentActivityCard />
        <AttentionRequiredCard />
      </section>
    </PageContainer>
  );
}
