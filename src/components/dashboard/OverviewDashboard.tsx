"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import type { MonthlyMetricPoint } from "@/constants/demoOverview";
import {
  Button,
  DateRangePicker,
  PageContainer,
  SectionHeading,
  formatDateRangeLabel,
  type CustomDateRangeValue,
} from "@/components/ui";
import { useMounted } from "@/hooks";
import { useCustomers } from "@/components/customers";
import {
  DEMO_REFERENCE_DATE,
  cn,
  computeAllCustomerSetupSummaries,
  computeCustomerSummary,
  computePaymentsSummary,
  computePropertySummary,
  computeSupportTicketsSummary,
  computeTenantSummary,
  formatCurrencyWithSettings,
  formatNumberWithSettings,
  getTodayIsoDate,
  isReceivedRevenueStatus,
} from "@/lib";
import { KpiGrid, type CompactKpiItem } from "./KpiGrid";
import {
  AnalyticsChartsSection,
  type SubscriptionSlice,
} from "./AnalyticsChartsSection";
import { RecentActivityCard } from "./RecentActivityCard";
import { AttentionRequiredCard } from "./AttentionRequiredCard";

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function buildMonthBuckets(startIso: string, endIso: string) {
  const [sy, sm] = startIso.split("-").map(Number);
  const [ey, em] = endIso.split("-").map(Number);
  if (!sy || !sm || !ey || !em) return [];

  const buckets: { key: string; label: string }[] = [];
  let y = sy;
  let m = sm;
  let guard = 0;
  while ((y < ey || (y === ey && m <= em)) && guard < 36) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    const label = `${SHORT_MONTHS[m - 1]} ${String(y).slice(2)}`;
    buckets.push({ key, label });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    guard += 1;
  }
  return buckets;
}

export function OverviewDashboard() {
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
    settings,
  } = useCustomers();

  const [dateRange, setDateRange] = useState<CustomDateRangeValue>({
    startDate: "2026-01-01",
    endDate: "2026-12-31",
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const todayIso = mounted ? getTodayIsoDate() : DEMO_REFERENCE_DATE;
  const setupSummaries = useMemo(
    () =>
      computeAllCustomerSetupSummaries(
        customers,
        propertyRecords,
        floors,
        rooms,
        beds,
        tenants,
      ),
    [customers, propertyRecords, floors, rooms, beds, tenants],
  );
  const customerSummary = computeCustomerSummary(customers, setupSummaries);
  const propertySummary = computePropertySummary(propertyRecords, beds);
  const tenantSummary = computeTenantSummary(tenants, beds);
  const occupiedBeds = beds.filter((b) => b.status === "occupied").length;
  const availableBeds = beds.filter((b) => b.status === "available").length;
  const totalBeds = beds.length;
  const occupancyPct =
    totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  const activeSubscriptionsCount = subscriptions.filter(
    (s) => s.status === "active",
  ).length;
  const expiredSubscriptionsCount = subscriptions.filter(
    (s) => s.status === "expired",
  ).length;

  const paymentSummary = computePaymentsSummary(
    paymentRecords,
    refundRecords,
    subscriptions,
    todayIso,
  );
  const supportSummary = computeSupportTicketsSummary(supportTickets);

  // Date-range scoped net verified subscription revenue (after refunds)
  const rangedRevenue = useMemo(() => {
    const grossVerified = paymentRecords
      .filter((p) => {
        if (!isReceivedRevenueStatus(p.status)) return false;
        const effectiveDate = p.verifiedAt ?? p.paymentDate;
        return (
          effectiveDate >= dateRange.startDate &&
          effectiveDate <= dateRange.endDate
        );
      })
      .reduce((sum, p) => sum + p.amountInr, 0);

    const refunded = refundRecords
      .filter(
        (r) =>
          r.refundDate >= dateRange.startDate &&
          r.refundDate <= dateRange.endDate,
      )
      .reduce((sum, r) => sum + r.amountInr, 0);

    return {
      grossVerified,
      refunded,
      netRevenue: Math.max(0, grossVerified - refunded),
    };
  }, [paymentRecords, refundRecords, dateRange]);

  const monthlyData = useMemo<MonthlyMetricPoint[]>(() => {
    const buckets = buildMonthBuckets(dateRange.startDate, dateRange.endDate);
    return buckets.map(({ key, label }) => {
      const monthCustomers = customers.filter(
        (c) =>
          c.joinedDate >= dateRange.startDate &&
          c.joinedDate <= dateRange.endDate &&
          c.joinedDate.startsWith(key),
      ).length;

      const monthProperties = propertyRecords.filter(
        (p) =>
          p.createdAt >= dateRange.startDate &&
          p.createdAt <= dateRange.endDate &&
          p.createdAt.startsWith(key),
      ).length;

      const monthTenants = tenants.filter((t) => {
        const d = t.tenancy.joiningDate || t.createdAt;
        return (
          d >= dateRange.startDate &&
          d <= dateRange.endDate &&
          d.startsWith(key)
        );
      }).length;

      const verified = paymentRecords
        .filter((p) => {
          if (!isReceivedRevenueStatus(p.status)) return false;
          const d = p.verifiedAt ?? p.paymentDate;
          return (
            d >= dateRange.startDate &&
            d <= dateRange.endDate &&
            d.startsWith(key)
          );
        })
        .reduce((sum, p) => sum + p.amountInr, 0);

      const refunded = refundRecords
        .filter(
          (r) =>
            r.refundDate >= dateRange.startDate &&
            r.refundDate <= dateRange.endDate &&
            r.refundDate.startsWith(key),
        )
        .reduce((sum, r) => sum + r.amountInr, 0);

      return {
        month: label,
        customers: monthCustomers,
        properties: monthProperties,
        tenants: monthTenants,
        revenue: Math.max(0, verified - refunded),
      };
    });
  }, [
    dateRange,
    customers,
    propertyRecords,
    tenants,
    paymentRecords,
    refundRecords,
  ]);

  const subscriptionDistribution = useMemo<SubscriptionSlice[]>(() => {
    const active = subscriptions.filter((s) => s.status === "active").length;
    const pending = subscriptions.filter((s) => s.status === "pending").length;
    const expired = subscriptions.filter((s) => s.status === "expired").length;
    const cancelled = subscriptions.filter(
      (s) => s.status === "cancelled",
    ).length;
    return [
      { name: "Active", value: active, color: "#1d4ed8" },
      { name: "Pending", value: pending, color: "#d97706" },
      { name: "Expired", value: expired, color: "#b91c1c" },
      { name: "Cancelled", value: cancelled, color: "#94a3b8" },
    ];
  }, [subscriptions]);

  const kpiItems: CompactKpiItem[] = [
    {
      id: "properties",
      label: "Total Properties",
      value: formatNumberWithSettings(
        propertySummary.totalProperties,
        settings.regional,
      ),
      detail: `${propertySummary.activeProperties} Active · ${propertySummary.totalProperties - propertySummary.activeProperties} Inactive`,
      detailTone: "neutral",
      href: "/properties",
    },
    {
      id: "customers",
      label: "Total Customers",
      value: formatNumberWithSettings(
        customerSummary.totalCustomers,
        settings.regional,
      ),
      detail: `${customerSummary.activeCustomers} Active`,
      detailTone: "neutral",
      href: "/customers",
    },
    {
      id: "tenants",
      label: "Total Tenants",
      value: formatNumberWithSettings(
        tenantSummary.activeTenants,
        settings.regional,
      ),
      detail: "Currently active",
      detailTone: "neutral",
      href: "/tenants",
    },
    {
      id: "beds",
      label: "Total Beds",
      value: formatNumberWithSettings(totalBeds, settings.regional),
      detail: `${occupiedBeds} Occupied · ${availableBeds} Available`,
      detailTone: "neutral",
      progressPct: occupancyPct,
      href: "/rooms-beds",
    },
    {
      id: "revenue",
      label: "Total Revenue",
      value: formatCurrencyWithSettings(
        rangedRevenue.netRevenue,
        settings.regional,
      ),
      detail: "Net subscription revenue",
      detailTone: "positive",
      href: "/payments",
    },
    {
      id: "subscriptions",
      label: "Active Subscriptions",
      value: formatNumberWithSettings(
        activeSubscriptionsCount,
        settings.regional,
      ),
      detail: `${expiredSubscriptionsCount} Expired`,
      detailTone: expiredSubscriptionsCount > 0 ? "attention" : "neutral",
      href: "/subscriptions",
    },
    {
      id: "pending-payments",
      label: "Pending Payments",
      value: formatNumberWithSettings(
        paymentSummary.pendingPaymentsCount,
        settings.regional,
      ),
      detail: "Awaiting verification",
      detailTone:
        paymentSummary.pendingPaymentsCount > 0 ? "attention" : "neutral",
      href: "/payments?status=pending_verification",
    },
    {
      id: "tickets",
      label: "Open Tickets",
      value: formatNumberWithSettings(
        supportSummary.activeOpen,
        settings.regional,
      ),
      detail: `${supportSummary.highPriorityActive} High priority`,
      detailTone:
        supportSummary.highPriorityActive > 0 ? "attention" : "neutral",
      href: "/support",
    },
  ];

  const rangeLabel = formatDateRangeLabel(dateRange);

  const handleRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);

    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }

    refreshTimerRef.current = window.setTimeout(() => {
      setIsRefreshing(false);
      refreshTimerRef.current = null;
    }, 350);
  };

  return (
    <PageContainer className="space-y-6">
      <SectionHeading
        as="h1"
        title="Overview"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <DateRangePicker
              value={dateRange}
              onApply={setDateRange}
              ariaLabel="Overview date range"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label="Refresh dashboard"
              className="h-9 px-3"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </Button>
          </div>
        }
      />

      <KpiGrid items={kpiItems} />

      <AnalyticsChartsSection
        data={monthlyData}
        subscriptionDistribution={subscriptionDistribution}
        rangeLabel={rangeLabel}
      />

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
