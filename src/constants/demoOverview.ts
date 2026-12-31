import type { StatusTagVariant } from "@/components/ui";

/**
 * STAGE 3 DEMO DATA ONLY.
 * Kept strictly separated from src/services/ so real Supabase queries
 * can replace this module cleanly after the shared database schema is finalized.
 *
 * Business definitions:
 * - Total Properties: Registered PG properties (not customers).
 * - Total Customers: Registered PG owners (one customer may own multiple properties).
 * - Total Tenants: Tenants across all registered properties.
 * - Total Beds: Registered beds across all properties.
 * - Total Revenue: Verified BinRo subscription revenue in INR (NOT PG tenant rent).
 * - Active Subscriptions: Currently active BinRo subscriptions.
 * - Pending Payments: Subscription payments awaiting admin verification.
 * - Open Support Tickets: Unresolved support requests.
 */

export type DateRangeKey = "30d" | "3m" | "6m" | "12m";

export const DATE_RANGE_OPTIONS: ReadonlyArray<{
  value: DateRangeKey;
  label: string;
}> = [
  { value: "30d", label: "Last 30 Days" },
  { value: "3m", label: "Last 3 Months" },
  { value: "6m", label: "Last 6 Months" },
  { value: "12m", label: "Last 12 Months" },
] as const;

export type KpiId =
  | "properties"
  | "customers"
  | "tenants"
  | "beds"
  | "revenue"
  | "subscriptions"
  | "pending-payments"
  | "tickets";

export interface DemoKpiItem {
  id: KpiId;
  label: string;
  value: string;
  description: string;
  trend?: string;
  trendTone?: "positive" | "neutral" | "attention";
  href: string;
}

export interface MonthlyMetricPoint {
  month: string;
  customers: number;
  revenue: number; // Verified BinRo subscription revenue in INR (excludes pending/rejected)
  properties: number;
  tenants: number;
}

export interface SubscriptionDistributionItem {
  name: "Active" | "Expired" | "Pending" | "Cancelled";
  value: number;
  color: string;
}

export type ActivityType =
  | "customer"
  | "property"
  | "tenant_import"
  | "subscription"
  | "payment"
  | "ticket";

export interface DemoActivityItem {
  id: string;
  type: ActivityType;
  description: string;
  entityName: string;
  timestamp: string;
  statusLabel: string;
  variant: StatusTagVariant;
}

export interface AttentionItem {
  id: string;
  title: string;
  description: string;
  countLabel: string;
  statusLabel: string;
  variant: StatusTagVariant;
  href: string;
}

export const FULL_MONTHLY_SERIES: readonly MonthlyMetricPoint[] = [
  { month: "Jan", customers: 3, revenue: 42000, properties: 4, tenants: 128 },
  { month: "Feb", customers: 4, revenue: 58000, properties: 5, tenants: 164 },
  { month: "Mar", customers: 3, revenue: 69000, properties: 4, tenants: 145 },
  { month: "Apr", customers: 5, revenue: 88000, properties: 7, tenants: 218 },
  { month: "May", customers: 4, revenue: 97000, properties: 6, tenants: 196 },
  { month: "Jun", customers: 6, revenue: 118000, properties: 8, tenants: 274 },
  { month: "Jul", customers: 5, revenue: 132000, properties: 7, tenants: 248 },
  { month: "Aug", customers: 7, revenue: 156000, properties: 9, tenants: 312 },
  { month: "Sep", customers: 6, revenue: 168000, properties: 8, tenants: 286 },
  { month: "Oct", customers: 8, revenue: 194000, properties: 11, tenants: 364 },
  { month: "Nov", customers: 7, revenue: 212000, properties: 10, tenants: 338 },
  { month: "Dec", customers: 9, revenue: 248000, properties: 12, tenants: 405 },
] as const;

export const DEMO_KPI_BY_RANGE: Record<DateRangeKey, readonly DemoKpiItem[]> = {
  "30d": [
    {
      id: "properties",
      label: "Total Properties",
      value: "91",
      description: "Registered PG buildings across owners",
      trend: "+12 this period",
      trendTone: "positive",
      href: "/properties",
    },
    {
      id: "customers",
      label: "Total Customers",
      value: "67",
      description: "Registered PG owners (multi-property allowed)",
      trend: "+9 new owners",
      trendTone: "positive",
      href: "/customers",
    },
    {
      id: "tenants",
      label: "Total Tenants",
      value: "3,078",
      description: "Tenants across all registered properties",
      trend: "+405 added",
      trendTone: "positive",
      href: "/tenants",
    },
    {
      id: "beds",
      label: "Total Beds",
      value: "3,640",
      description: "Registered bed capacity across all PGs",
      trend: "84.6% occupied",
      trendTone: "neutral",
      href: "/rooms-beds",
    },
    {
      id: "revenue",
      label: "Total Revenue",
      value: "₹2,48,000",
      description: "Verified BinRo subscription revenue only",
      trend: "+17.0% vs prev",
      trendTone: "positive",
      href: "/payments",
    },
    {
      id: "subscriptions",
      label: "Active Subscriptions",
      value: "52",
      description: "Currently active BinRo owner plans",
      trend: "77.6% active",
      trendTone: "positive",
      href: "/subscriptions",
    },
    {
      id: "pending-payments",
      label: "Pending Payments",
      value: "6",
      description: "Subscription payments awaiting verification",
      trend: "Review queue",
      trendTone: "attention",
      href: "/payments",
    },
    {
      id: "tickets",
      label: "Open Support Tickets",
      value: "5",
      description: "Unresolved customer support requests",
      trend: "2 high priority",
      trendTone: "attention",
      href: "/support",
    },
  ],
  "3m": [
    {
      id: "properties",
      label: "Total Properties",
      value: "91",
      description: "Registered PG buildings across owners",
      trend: "+33 in 3 months",
      trendTone: "positive",
      href: "/properties",
    },
    {
      id: "customers",
      label: "Total Customers",
      value: "67",
      description: "Registered PG owners (multi-property allowed)",
      trend: "+24 new owners",
      trendTone: "positive",
      href: "/customers",
    },
    {
      id: "tenants",
      label: "Total Tenants",
      value: "3,078",
      description: "Tenants across all registered properties",
      trend: "+1,107 added",
      trendTone: "positive",
      href: "/tenants",
    },
    {
      id: "beds",
      label: "Total Beds",
      value: "3,640",
      description: "Registered bed capacity across all PGs",
      trend: "84.6% occupied",
      trendTone: "neutral",
      href: "/rooms-beds",
    },
    {
      id: "revenue",
      label: "Total Revenue",
      value: "₹6,54,000",
      description: "Verified BinRo subscription revenue only",
      trend: "+43.4% vs prev 3m",
      trendTone: "positive",
      href: "/payments",
    },
    {
      id: "subscriptions",
      label: "Active Subscriptions",
      value: "52",
      description: "Currently active BinRo owner plans",
      trend: "77.6% active",
      trendTone: "positive",
      href: "/subscriptions",
    },
    {
      id: "pending-payments",
      label: "Pending Payments",
      value: "6",
      description: "Subscription payments awaiting verification",
      trend: "Review queue",
      trendTone: "attention",
      href: "/payments",
    },
    {
      id: "tickets",
      label: "Open Support Tickets",
      value: "5",
      description: "Unresolved customer support requests",
      trend: "2 high priority",
      trendTone: "attention",
      href: "/support",
    },
  ],
  "6m": [
    {
      id: "properties",
      label: "Total Properties",
      value: "91",
      description: "Registered PG buildings across owners",
      trend: "+57 in 6 months",
      trendTone: "positive",
      href: "/properties",
    },
    {
      id: "customers",
      label: "Total Customers",
      value: "67",
      description: "Registered PG owners (multi-property allowed)",
      trend: "+42 new owners",
      trendTone: "positive",
      href: "/customers",
    },
    {
      id: "tenants",
      label: "Total Tenants",
      value: "3,078",
      description: "Tenants across all registered properties",
      trend: "+1,953 added",
      trendTone: "positive",
      href: "/tenants",
    },
    {
      id: "beds",
      label: "Total Beds",
      value: "3,640",
      description: "Registered bed capacity across all PGs",
      trend: "84.6% occupied",
      trendTone: "neutral",
      href: "/rooms-beds",
    },
    {
      id: "revenue",
      label: "Total Revenue",
      value: "₹11,10,000",
      description: "Verified BinRo subscription revenue only",
      trend: "+135.2% vs H1",
      trendTone: "positive",
      href: "/payments",
    },
    {
      id: "subscriptions",
      label: "Active Subscriptions",
      value: "52",
      description: "Currently active BinRo owner plans",
      trend: "77.6% active",
      trendTone: "positive",
      href: "/subscriptions",
    },
    {
      id: "pending-payments",
      label: "Pending Payments",
      value: "6",
      description: "Subscription payments awaiting verification",
      trend: "Review queue",
      trendTone: "attention",
      href: "/payments",
    },
    {
      id: "tickets",
      label: "Open Support Tickets",
      value: "5",
      description: "Unresolved customer support requests",
      trend: "2 high priority",
      trendTone: "attention",
      href: "/support",
    },
  ],
  "12m": [
    {
      id: "properties",
      label: "Total Properties",
      value: "91",
      description: "Registered PG buildings across owners",
      trend: "Full-year total",
      trendTone: "positive",
      href: "/properties",
    },
    {
      id: "customers",
      label: "Total Customers",
      value: "67",
      description: "Registered PG owners (multi-property allowed)",
      trend: "Full-year total",
      trendTone: "positive",
      href: "/customers",
    },
    {
      id: "tenants",
      label: "Total Tenants",
      value: "3,078",
      description: "Tenants across all registered properties",
      trend: "Full-year total",
      trendTone: "positive",
      href: "/tenants",
    },
    {
      id: "beds",
      label: "Total Beds",
      value: "3,640",
      description: "Registered bed capacity across all PGs",
      trend: "84.6% occupied",
      trendTone: "neutral",
      href: "/rooms-beds",
    },
    {
      id: "revenue",
      label: "Total Revenue",
      value: "₹15,82,000",
      description: "Verified BinRo subscription revenue only",
      trend: "Verified INR total",
      trendTone: "positive",
      href: "/payments",
    },
    {
      id: "subscriptions",
      label: "Active Subscriptions",
      value: "52",
      description: "Currently active BinRo owner plans",
      trend: "77.6% active",
      trendTone: "positive",
      href: "/subscriptions",
    },
    {
      id: "pending-payments",
      label: "Pending Payments",
      value: "6",
      description: "Subscription payments awaiting verification",
      trend: "Review queue",
      trendTone: "attention",
      href: "/payments",
    },
    {
      id: "tickets",
      label: "Open Support Tickets",
      value: "5",
      description: "Unresolved customer support requests",
      trend: "2 high priority",
      trendTone: "attention",
      href: "/support",
    },
  ],
};

export function getMonthlySeriesForRange(
  range: DateRangeKey,
): readonly MonthlyMetricPoint[] {
  switch (range) {
    case "30d":
      return FULL_MONTHLY_SERIES.slice(-2);
    case "3m":
      return FULL_MONTHLY_SERIES.slice(-3);
    case "6m":
      return FULL_MONTHLY_SERIES.slice(-6);
    case "12m":
      return FULL_MONTHLY_SERIES;
  }
}

export const DEMO_SUBSCRIPTION_DISTRIBUTION: readonly SubscriptionDistributionItem[] = [
  { name: "Active", value: 52, color: "#1d4ed8" },
  { name: "Pending", value: 6, color: "#93c5fd" },
  { name: "Expired", value: 5, color: "#9ca3af" },
  { name: "Cancelled", value: 4, color: "#d1d5db" },
] as const;

export const DEMO_RECENT_ACTIVITY: readonly DemoActivityItem[] = [
  {
    id: "act-1",
    type: "customer",
    description: "New customer registered",
    entityName: "Rohan Kulkarni · UrbanNest Hospitality",
    timestamp: "18 min ago",
    statusLabel: "Customer",
    variant: "brand",
  },
  {
    id: "act-2",
    type: "property",
    description: "New property added",
    entityName: "Oakwood Residency PG (42 beds)",
    timestamp: "1 hour ago",
    statusLabel: "Property",
    variant: "neutral",
  },
  {
    id: "act-3",
    type: "tenant_import",
    description: "Tenant bulk import completed",
    entityName: "Cedar Living PG · 64 tenant records",
    timestamp: "3 hours ago",
    statusLabel: "Completed",
    variant: "success",
  },
  {
    id: "act-4",
    type: "subscription",
    description: "Subscription activated",
    entityName: "MetroStay Homes · Annual Growth Plan",
    timestamp: "Yesterday, 4:15 PM",
    statusLabel: "Active",
    variant: "success",
  },
  {
    id: "act-5",
    type: "payment",
    description: "UPI payment approved",
    entityName: "GreenView PG · ₹14,999 verified",
    timestamp: "Yesterday, 11:40 AM",
    statusLabel: "Verified",
    variant: "success",
  },
  {
    id: "act-6",
    type: "ticket",
    description: "New support ticket submitted",
    entityName: "Skyline Suites · Room import formatting help",
    timestamp: "2 days ago",
    statusLabel: "Open",
    variant: "warning",
  },
] as const;

export const DEMO_ATTENTION_ITEMS: readonly AttentionItem[] = [
  {
    id: "att-1",
    title: "UPI payments awaiting verification",
    description: "Subscription payment proofs submitted by PG owners for admin check.",
    countLabel: "6 payments",
    statusLabel: "Needs review",
    variant: "warning",
    href: "/payments",
  },
  {
    id: "att-2",
    title: "Customers with incomplete setup",
    description: "Self-registered owners who still have incomplete property, room, bed, or tenant setup.",
    countLabel: "4 customers",
    statusLabel: "Needs setup",
    variant: "warning",
    href: "/customers?setup=incomplete",
  },
  {
    id: "att-3",
    title: "Expired subscriptions requiring attention",
    description: "Owner accounts past renewal date requiring follow-up.",
    countLabel: "5 accounts",
    statusLabel: "Expired",
    variant: "error",
    href: "/subscriptions",
  },
  {
    id: "att-4",
    title: "New support tickets",
    description: "Unresolved customer inquiries awaiting response or assignment.",
    countLabel: "5 tickets",
    statusLabel: "Open",
    variant: "neutral",
    href: "/support",
  },
] as const;
