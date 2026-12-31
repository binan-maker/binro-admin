import * as XLSX from "xlsx";
import type {
  Bed,
  BusinessOverviewReport,
  Customer,
  CustomerReport,
  DemoSupportAdmin,
  Floor,
  NamedCountItem,
  PaymentMethod,
  PaymentRecord,
  Property,
  PropertyReport,
  RefundRecord,
  ReportCategoryKey,
  ReportCategoryMeta,
  ReportDatePreset,
  ReportDateRange,
  ReportExportPayload,
  ReportFilters,
  RevenueReport,
  Room,
  SubscriptionLifecycleStatus,
  SubscriptionRecord,
  SubscriptionReport,
  SupportReport,
  SupportTicket,
  TenancyStatus,
  Tenant,
  TenantReport,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/types";
import {
  ACCOUNT_STATUS_LABELS,
  SUBSCRIPTION_STATUS_LABELS,
  computeAllCustomerSetupSummaries,
} from "./customers";
import { PROPERTY_STATUS_LABELS } from "./properties";
import { computePropertyRoomRelationship } from "./roomsBeds";
import { TENANCY_STATUS_LABELS, isOccupyingStatus } from "./tenants";
import {
  SUBSCRIPTION_BILLING_CYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_LABELS,
} from "./subscriptions";
import {
  PAYMENT_METHOD_COLORS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  isReceivedRevenueStatus,
} from "./payments";
import {
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  isActiveOpenTicket,
} from "./support";

export const REPORT_CATEGORIES: readonly ReportCategoryMeta[] = [
  {
    key: "overview",
    label: "Business Overview",
    shortLabel: "Overview",
    description: "Cross-platform snapshot of customers, capacity, subscriptions, verified revenue, and support.",
    filenameBase: "binro-business-overview-report",
  },
  {
    key: "customers",
    label: "Customer Reports",
    shortLabel: "Customers",
    description: "PG owner growth, account health, setup completion, and regional footprint.",
    filenameBase: "binro-customer-report",
  },
  {
    key: "properties",
    label: "Property Reports",
    shortLabel: "Properties",
    description: "Building inventory, room counts, and strict bed availability across all locations.",
    filenameBase: "binro-property-report",
  },
  {
    key: "tenants",
    label: "Tenant Reports",
    shortLabel: "Tenants",
    description: "Tenant lifecycle distribution, growth trends, and property-level occupancy.",
    filenameBase: "binro-tenant-report",
  },
  {
    key: "subscriptions",
    label: "Subscription Reports",
    shortLabel: "Subscriptions",
    description: "Plan mix, lifecycle health, renewals, and upcoming expirations.",
    filenameBase: "binro-subscription-report",
  },
  {
    key: "revenue",
    label: "Revenue Reports",
    shortLabel: "Revenue",
    description: "BinRo software subscription revenue (verified payments minus recorded refunds only).",
    filenameBase: "binro-revenue-report",
  },
  {
    key: "support",
    label: "Support Reports",
    shortLabel: "Support",
    description: "Ticket volume, priority mix, category breakdown, admin workload, and resolution time.",
    filenameBase: "binro-support-report",
  },
] as const;

export const REPORT_DATE_PRESET_OPTIONS: ReadonlyArray<{
  value: ReportDatePreset;
  label: string;
}> = [
  { value: "all", label: "All Time" },
  { value: "30d", label: "Last 30 Days" },
  { value: "3m", label: "Last 3 Months" },
  { value: "6m", label: "Last 6 Months" },
  { value: "12m", label: "Last 12 Months" },
  { value: "ytd", label: "Year to Date" },
  { value: "custom", label: "Custom Range" },
];

export const DEFAULT_REPORT_FILTERS: ReportFilters = {
  preset: "all",
  customStart: "",
  customEnd: "",
  customerId: "",
  propertyId: "",
  subscriptionStatus: "",
  paymentStatus: "",
  paymentMethod: "",
  ticketStatus: "",
  ticketPriority: "",
};

const CHART_PALETTE = {
  brand: "#1d4ed8",
  brandMid: "#3b82f6",
  brandSoft: "#60a5fa",
  brandDeep: "#1e40af",
  success: "#15803d",
  warning: "#b45309",
  error: "#b91c1c",
  slate: "#64748b",
  neutral: "#9ca3af",
} as const;

function extractIsoDate(value: string | null | undefined): string {
  if (!value) return "";
  return value.slice(0, 10);
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, "0");
  const nd = String(dt.getDate()).padStart(2, "0");
  return `${ny}-${nm}-${nd}`;
}

function subtractMonthsIso(isoDate: string, months: number): string {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  const dt = new Date(y, m - 1 - months, 1);
  const lastDay = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
  dt.setDate(Math.min(d, lastDay));
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, "0");
  const nd = String(dt.getDate()).padStart(2, "0");
  return `${ny}-${nm}-${nd}`;
}

function diffDaysIso(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.slice(0, 10).split("-").map(Number);
  const [ty, tm, td] = toIso.slice(0, 10).split("-").map(Number);
  const a = new Date(fy, fm - 1, fd).getTime();
  const b = new Date(ty, tm - 1, td).getTime();
  return Math.round((b - a) / 86_400_000);
}

function parseDateTimeMs(value: string | null | undefined): number | null {
  if (!value) return null;
  const [datePart, timePart] = value.trim().split(/[ T]/);
  if (!datePart) return null;
  const [y, m, d] = datePart.split("-").map(Number);
  if (!y || !m || !d) return null;
  let hh = 0;
  let mm = 0;
  if (timePart) {
    const [hStr, mStr] = timePart.split(":");
    hh = Number(hStr) || 0;
    mm = Number(mStr) || 0;
  }
  const dt = new Date(y, m - 1, d, hh, mm, 0, 0);
  const ms = dt.getTime();
  return Number.isNaN(ms) ? null : ms;
}

export function formatMonthShortLabel(monthKey: string): string {
  const [y, m] = monthKey.split("-").map(Number);
  if (!y || !m) return monthKey;
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "2-digit",
  }).format(new Date(y, m - 1, 1));
}

export function formatResolutionDuration(hours: number | null): string {
  if (hours === null || !Number.isFinite(hours)) return "Unavailable";
  if (hours < 1) {
    return `${Math.max(1, Math.round(hours * 60))} min`;
  }
  if (hours < 24) {
    return `${hours.toFixed(1)} hrs`;
  }
  const days = hours / 24;
  return `${days.toFixed(1)} days`;
}

export function resolveReportDateRange(
  preset: ReportDatePreset,
  customStart: string,
  customEnd: string,
  referenceDateIso: string,
): ReportDateRange {
  if (preset === "all") {
    return { startDate: null, endDate: null, label: "All Time" };
  }
  if (preset === "30d") {
    const startDate = addDaysIso(referenceDateIso, -29);
    return {
      startDate,
      endDate: referenceDateIso,
      label: `Last 30 Days (${startDate} to ${referenceDateIso})`,
    };
  }
  if (preset === "3m") {
    const startDate = subtractMonthsIso(referenceDateIso, 3);
    return {
      startDate,
      endDate: referenceDateIso,
      label: `Last 3 Months (${startDate} to ${referenceDateIso})`,
    };
  }
  if (preset === "6m") {
    const startDate = subtractMonthsIso(referenceDateIso, 6);
    return {
      startDate,
      endDate: referenceDateIso,
      label: `Last 6 Months (${startDate} to ${referenceDateIso})`,
    };
  }
  if (preset === "12m") {
    const startDate = subtractMonthsIso(referenceDateIso, 12);
    return {
      startDate,
      endDate: referenceDateIso,
      label: `Last 12 Months (${startDate} to ${referenceDateIso})`,
    };
  }
  if (preset === "ytd") {
    const startDate = `${referenceDateIso.slice(0, 4)}-01-01`;
    return {
      startDate,
      endDate: referenceDateIso,
      label: `Year to Date (${startDate} to ${referenceDateIso})`,
    };
  }

  // Custom range
  const validStart = customStart || null;
  const validEnd = customEnd || null;
  if (validStart && validEnd && validStart > validEnd) {
    return {
      startDate: validEnd,
      endDate: validStart,
      label: `${validEnd} to ${validStart}`,
    };
  }
  if (validStart && validEnd) {
    return { startDate: validStart, endDate: validEnd, label: `${validStart} to ${validEnd}` };
  }
  if (validStart) {
    return { startDate: validStart, endDate: null, label: `From ${validStart}` };
  }
  if (validEnd) {
    return { startDate: null, endDate: validEnd, label: `Up to ${validEnd}` };
  }
  return { startDate: null, endDate: null, label: "Custom (All Dates)" };
}

export function isDateInRange(
  value: string | null | undefined,
  range: ReportDateRange,
): boolean {
  const iso = extractIsoDate(value);
  if (!iso) return false;
  if (range.startDate && iso < range.startDate) return false;
  if (range.endDate && iso > range.endDate) return false;
  return true;
}

function enumerateMonthKeys(
  startMonth: string,
  endMonth: string,
): string[] {
  const [sy, sm] = startMonth.split("-").map(Number);
  const [ey, em] = endMonth.split("-").map(Number);
  if (!sy || !sm || !ey || !em) return [];
  const keys: string[] = [];
  let y = sy;
  let m = sm;
  let guard = 0;
  while ((y < ey || (y === ey && m <= em)) && guard < 60) {
    keys.push(`${y}-${String(m).padStart(2, "0")}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    guard += 1;
  }
  return keys;
}

export function buildReportMonthKeys(
  range: ReportDateRange,
  observedDates: readonly string[],
  referenceDateIso: string,
): string[] {
  const validMonths = observedDates
    .map((d) => extractIsoDate(d).slice(0, 7))
    .filter((k) => /^\d{4}-\d{2}$/.test(k))
    .sort();

  const refMonth = referenceDateIso.slice(0, 7);
  const startMonth = range.startDate
    ? range.startDate.slice(0, 7)
    : validMonths[0] ?? refMonth;
  const endMonth = range.endDate
    ? range.endDate.slice(0, 7)
    : validMonths[validMonths.length - 1] ?? refMonth;

  const finalEnd = endMonth < startMonth ? startMonth : endMonth;
  const keys = enumerateMonthKeys(startMonth, finalEnd);
  return keys.length > 0 ? keys : [refMonth];
}

function countMonthlyMap(dates: readonly string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const d of dates) {
    const key = extractIsoDate(d).slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(key)) {
      map.set(key, (map.get(key) ?? 0) + 1);
    }
  }
  return map;
}

function buildCumulativeGrowth(
  monthKeys: readonly string[],
  allEntityDates: readonly string[],
): Array<{ monthKey: string; label: string; count: number; cumulative: number }> {
  const firstMonth = monthKeys[0] ?? "";
  let running = 0;
  for (const d of allEntityDates) {
    const mk = extractIsoDate(d).slice(0, 7);
    if (firstMonth && mk && mk < firstMonth) {
      running += 1;
    }
  }
  const counts = countMonthlyMap(allEntityDates);
  return monthKeys.map((monthKey) => {
    const count = counts.get(monthKey) ?? 0;
    running += count;
    return {
      monthKey,
      label: formatMonthShortLabel(monthKey),
      count,
      cumulative: running,
    };
  });
}

function matchesCustomerProperty(
  entityCustomerId: string,
  entityPropertyId: string | null,
  filters: ReportFilters,
): boolean {
  if (filters.customerId && entityCustomerId !== filters.customerId) {
    return false;
  }
  if (filters.propertyId && entityPropertyId !== filters.propertyId) {
    return false;
  }
  return true;
}

// =====================================================================
// 1. Business Overview Report
// =====================================================================
export function computeBusinessOverviewReport(params: {
  customers: readonly Customer[];
  properties: readonly Property[];
  floors: readonly Floor[];
  rooms: readonly Room[];
  beds: readonly Bed[];
  tenants: readonly Tenant[];
  subscriptions: readonly SubscriptionRecord[];
  payments: readonly PaymentRecord[];
  refunds: readonly RefundRecord[];
  tickets: readonly SupportTicket[];
  filters: ReportFilters;
  range: ReportDateRange;
  referenceDateIso: string;
}): BusinessOverviewReport {
  const {
    customers,
    properties,
    rooms,
    beds,
    tenants,
    subscriptions,
    payments,
    refunds,
    tickets,
    filters,
    range,
    referenceDateIso,
  } = params;

  const scopedProperties = properties.filter((p) =>
    matchesCustomerProperty(p.customerId, p.id, filters),
  );
  const allowedPropIds = new Set(scopedProperties.map((p) => p.id));

  const scopedCustomers = customers.filter((c) => {
    if (filters.customerId && c.id !== filters.customerId) return false;
    if (filters.propertyId) {
      const targetProp = properties.find((p) => p.id === filters.propertyId);
      if (!targetProp || targetProp.customerId !== c.id) return false;
    }
    return true;
  });
  const allowedCustomerIds = new Set(scopedCustomers.map((c) => c.id));

  const scopedRooms = rooms.filter((r) => allowedPropIds.has(r.propertyId));
  const scopedBeds = beds.filter((b) => allowedPropIds.has(b.propertyId));
  const scopedTenants = tenants.filter((t) =>
    matchesCustomerProperty(t.accommodation.customerId, t.accommodation.propertyId, filters),
  );
  const scopedSubs = subscriptions.filter((s) =>
    allowedCustomerIds.has(s.customerId),
  );
  const scopedPayments = payments.filter((p) =>
    allowedCustomerIds.has(p.customerId),
  );
  const scopedPaymentIds = new Set(scopedPayments.map((p) => p.id));
  const scopedRefunds = refunds.filter((r) =>
    scopedPaymentIds.has(r.paymentId),
  );
  const scopedTickets = tickets.filter((t) =>
    matchesCustomerProperty(t.customerId, t.propertyId, filters),
  );

  // Period-filtered financials (strictly verified revenue minus refunds)
  const paymentsInRange = scopedPayments.filter((p) =>
    isDateInRange(p.paymentDate, range),
  );
  const refundsInRange = scopedRefunds.filter((r) =>
    isDateInRange(r.refundDate, range),
  );

  const grossVerifiedRevenue = paymentsInRange
    .filter((p) => isReceivedRevenueStatus(p.status))
    .reduce((sum, p) => sum + p.amountInr, 0);
  const totalRefunded = refundsInRange.reduce((sum, r) => sum + r.amountInr, 0);
  const verifiedNetRevenue = Math.max(0, grossVerifiedRevenue - totalRefunded);

  const pendingPaymentsList = paymentsInRange.filter(
    (p) => p.status === "pending_verification",
  );
  const pendingPaymentsAmount = pendingPaymentsList.reduce(
    (sum, p) => sum + p.amountInr,
    0,
  );

  const openSupportTickets = scopedTickets.filter((t) =>
    isActiveOpenTicket(t.status),
  ).length;
  const highPriorityActiveTickets = scopedTickets.filter(
    (t) =>
      isActiveOpenTicket(t.status) &&
      (t.priority === "high" || t.priority === "urgent"),
  ).length;

  const observedDates = [
    ...scopedCustomers.map((c) => c.joinedDate),
    ...scopedProperties.map((p) => p.createdAt),
    ...scopedTenants.map((t) => t.tenancy.joiningDate),
    ...scopedSubs.map((s) => s.startDate),
    ...scopedPayments.map((p) => p.paymentDate),
    ...scopedRefunds.map((r) => r.refundDate),
  ];
  const monthKeys = buildReportMonthKeys(range, observedDates, referenceDateIso);

  const custCounts = countMonthlyMap(scopedCustomers.map((c) => c.joinedDate));
  const propCounts = countMonthlyMap(scopedProperties.map((p) => p.createdAt));
  const tenantCounts = countMonthlyMap(scopedTenants.map((t) => t.tenancy.joiningDate));
  const subCounts = countMonthlyMap(scopedSubs.map((s) => s.startDate));

  const verifiedByMonth = new Map<string, number>();
  for (const p of scopedPayments) {
    if (!isReceivedRevenueStatus(p.status)) continue;
    const mk = p.paymentDate.slice(0, 7);
    verifiedByMonth.set(mk, (verifiedByMonth.get(mk) ?? 0) + p.amountInr);
  }
  const refundByMonth = new Map<string, number>();
  for (const r of scopedRefunds) {
    const mk = r.refundDate.slice(0, 7);
    refundByMonth.set(mk, (refundByMonth.get(mk) ?? 0) + r.amountInr);
  }

  const monthlySeries = monthKeys.map((monthKey) => {
    const gross = verifiedByMonth.get(monthKey) ?? 0;
    const ref = refundByMonth.get(monthKey) ?? 0;
    return {
      monthKey,
      label: formatMonthShortLabel(monthKey),
      customers: custCounts.get(monthKey) ?? 0,
      properties: propCounts.get(monthKey) ?? 0,
      tenants: tenantCounts.get(monthKey) ?? 0,
      subscriptions: subCounts.get(monthKey) ?? 0,
      verifiedRevenue: Math.max(0, gross - ref),
    };
  });

  return {
    totalCustomers: scopedCustomers.length,
    activeCustomers: scopedCustomers.filter((c) => c.accountStatus === "active")
      .length,
    totalProperties: scopedProperties.length,
    totalRooms: scopedRooms.length,
    totalBeds: scopedBeds.length,
    occupiedBeds: scopedBeds.filter((b) => b.status === "occupied").length,
    availableBeds: scopedBeds.filter((b) => b.status === "available").length,
    totalTenants: scopedTenants.length,
    activeSubscriptions: scopedSubs.filter((s) => s.status === "active").length,
    expiredSubscriptions: scopedSubs.filter((s) => s.status === "expired").length,
    grossVerifiedRevenue,
    totalRefunded,
    verifiedNetRevenue,
    pendingPaymentsAmount,
    pendingPaymentsCount: pendingPaymentsList.length,
    openSupportTickets,
    highPriorityActiveTickets,
    monthlySeries,
  };
}

// =====================================================================
// 2. Customer Report
// =====================================================================
export function computeCustomerReport(params: {
  customers: readonly Customer[];
  properties: readonly Property[];
  floors: readonly Floor[];
  rooms: readonly Room[];
  beds: readonly Bed[];
  tenants: readonly Tenant[];
  subscriptions: readonly SubscriptionRecord[];
  filters: ReportFilters;
  range: ReportDateRange;
  referenceDateIso: string;
}): CustomerReport {
  const {
    customers,
    properties,
    floors,
    rooms,
    beds,
    tenants,
    subscriptions,
    filters,
    range,
    referenceDateIso,
  } = params;

  const propCountByCustomer = new Map<string, number>();
  for (const p of properties) {
    propCountByCustomer.set(
      p.customerId,
      (propCountByCustomer.get(p.customerId) ?? 0) + 1,
    );
  }

  const latestSubByCustomer = new Map<string, SubscriptionRecord>();
  for (const s of subscriptions) {
    const prev = latestSubByCustomer.get(s.customerId);
    if (!prev || s.startDate >= prev.startDate) {
      latestSubByCustomer.set(s.customerId, s);
    }
  }

  const scoped = customers.filter((c) => {
    if (filters.customerId && c.id !== filters.customerId) return false;
    if (filters.propertyId) {
      const targetProp = properties.find((p) => p.id === filters.propertyId);
      if (!targetProp || targetProp.customerId !== c.id) return false;
    }
    if (filters.subscriptionStatus) {
      const sub = latestSubByCustomer.get(c.id);
      const effectiveSubStatus = sub ? sub.status : c.subscriptionStatus;
      if (effectiveSubStatus !== filters.subscriptionStatus) return false;
    }
    return true;
  });

  const newInPeriod = scoped.filter((c) => isDateInRange(c.joinedDate, range));

  const accountCounts: Record<string, number> = {
    active: 0,
    inactive: 0,
    suspended: 0,
  };
  const subCounts: Record<string, number> = {
    active: 0,
    pending: 0,
    expired: 0,
    not_assigned: 0,
  };
  const stateCounts = new Map<string, number>();
  const quarterCounts = new Map<string, number>();

  for (const c of scoped) {
    accountCounts[c.accountStatus] = (accountCounts[c.accountStatus] ?? 0) + 1;
    subCounts[c.subscriptionStatus] = (subCounts[c.subscriptionStatus] ?? 0) + 1;

    const stateLabel = c.state?.trim() || "Unspecified";
    stateCounts.set(stateLabel, (stateCounts.get(stateLabel) ?? 0) + 1);

    const [y, m] = c.joinedDate.split("-").map(Number);
    if (y && m) {
      const q = Math.floor((m - 1) / 3) + 1;
      const qKey = `${y} Q${q}`;
      quarterCounts.set(qKey, (quarterCounts.get(qKey) ?? 0) + 1);
    }
  }

  const monthKeys = buildReportMonthKeys(
    range,
    scoped.map((c) => c.joinedDate),
    referenceDateIso,
  );
  const growthSeries = buildCumulativeGrowth(
    monthKeys,
    scoped.map((c) => c.joinedDate),
  );

  const byAccountStatus: NamedCountItem[] = [
    { name: "Active", value: accountCounts.active, color: CHART_PALETTE.success },
    { name: "Inactive", value: accountCounts.inactive, color: CHART_PALETTE.neutral },
    { name: "Suspended", value: accountCounts.suspended, color: CHART_PALETTE.error },
  ].filter((item) => item.value > 0);

  const bySubscriptionStatus: NamedCountItem[] = [
    { name: "Active", value: subCounts.active, color: CHART_PALETTE.brand },
    { name: "Pending", value: subCounts.pending, color: CHART_PALETTE.warning },
    { name: "Expired", value: subCounts.expired, color: CHART_PALETTE.error },
    { name: "Not Assigned", value: subCounts.not_assigned, color: CHART_PALETTE.neutral },
  ].filter((item) => item.value > 0);

  const byState: NamedCountItem[] = Array.from(stateCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], idx) => ({
      name,
      value,
      color: idx === 0 ? CHART_PALETTE.brand : idx === 1 ? CHART_PALETTE.brandMid : CHART_PALETTE.brandSoft,
    }));

  const byRegistrationPeriod: NamedCountItem[] = Array.from(quarterCounts.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, value]) => ({
      name,
      value,
      color: CHART_PALETTE.brand,
    }));

  const rows = scoped.map((customer) => ({
    customer,
    propertyCount: propCountByCustomer.get(customer.id) ?? 0,
    accountStatus: customer.accountStatus,
    subscriptionStatus: customer.subscriptionStatus,
    joinedDate: customer.joinedDate,
  }));

  const setupSummaries = computeAllCustomerSetupSummaries(
    scoped,
    properties,
    floors,
    rooms,
    beds,
    tenants,
  );
  const incompleteSetup = scoped.filter((c) => {
    const summary = setupSummaries.get(c.id);
    return summary && summary.status !== "setup_complete";
  }).length;

  return {
    totalCustomers: scoped.length,
    newCustomersInPeriod: newInPeriod.length,
    activeCustomers: accountCounts.active,
    inactiveCustomers: accountCounts.inactive,
    suspendedCustomers: accountCounts.suspended,
    activeSubscriptions: subCounts.active,
    expiredSubscriptions: subCounts.expired,
    incompleteSetup,
    growthSeries,
    byAccountStatus,
    bySubscriptionStatus,
    byState,
    byRegistrationPeriod,
    rows,
  };
}

// =====================================================================
// 3. Property Report
// =====================================================================
export function computePropertyReport(params: {
  customers: readonly Customer[];
  properties: readonly Property[];
  floors: readonly Floor[];
  rooms: readonly Room[];
  beds: readonly Bed[];
  filters: ReportFilters;
  range: ReportDateRange;
  referenceDateIso: string;
}): PropertyReport {
  const { customers, properties, floors, rooms, beds, filters, range, referenceDateIso } =
    params;

  const customerMap = new Map(customers.map((c) => [c.id, c]));

  const scoped = properties.filter((p) =>
    matchesCustomerProperty(p.customerId, p.id, filters),
  );

  let totalFloors = 0;
  let totalRooms = 0;
  let totalBeds = 0;
  let occupiedBeds = 0;
  let availableBeds = 0;
  let reservedBeds = 0;
  let maintenanceBeds = 0;
  let inactiveBeds = 0;

  let activeProperties = 0;
  let inactiveProperties = 0;
  let underSetupProperties = 0;
  const cityCounts = new Map<string, number>();

  const rows = scoped.map((property) => {
    const rel = computePropertyRoomRelationship(
      property.id,
      property.customerId,
      floors,
      rooms,
      beds,
    );
    const customer = customerMap.get(property.customerId);

    totalFloors += rel.floorCount;
    totalRooms += rel.roomCount;
    totalBeds += rel.totalBeds;
    occupiedBeds += rel.occupiedBeds;
    availableBeds += rel.availableBeds; // Strictly status === "available"
    reservedBeds += rel.reservedBeds;
    maintenanceBeds += rel.maintenanceBeds;
    inactiveBeds += rel.inactiveBeds;

    if (property.status === "active") activeProperties += 1;
    else if (property.status === "inactive") inactiveProperties += 1;
    else underSetupProperties += 1;

    const cityLabel = property.address.city?.trim() || "Unspecified";
    cityCounts.set(cityLabel, (cityCounts.get(cityLabel) ?? 0) + 1);

    // Active bed denominator excludes inactive beds so occupancy reflects sellable inventory
    const sellableBeds = rel.totalBeds - rel.inactiveBeds;
    const occupancyRate =
      sellableBeds > 0 ? Math.round((rel.occupiedBeds / sellableBeds) * 100) : 0;

    return {
      property,
      customerName: customer?.ownerName ?? "Unknown Customer",
      customerBusiness: customer?.businessName ?? "—",
      floorCount: rel.floorCount,
      roomCount: rel.roomCount,
      totalBeds: rel.totalBeds,
      occupiedBeds: rel.occupiedBeds,
      availableBeds: rel.availableBeds,
      reservedBeds: rel.reservedBeds,
      maintenanceBeds: rel.maintenanceBeds,
      inactiveBeds: rel.inactiveBeds,
      occupancyRate,
    };
  });

  const byStatus: NamedCountItem[] = [
    { name: "Active", value: activeProperties, color: CHART_PALETTE.success },
    { name: "Under Setup", value: underSetupProperties, color: CHART_PALETTE.warning },
    { name: "Inactive", value: inactiveProperties, color: CHART_PALETTE.neutral },
  ].filter((i) => i.value > 0);

  const byLocation: NamedCountItem[] = Array.from(cityCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], idx) => ({
      name,
      value,
      color: idx === 0 ? CHART_PALETTE.brand : CHART_PALETTE.brandMid,
    }));

  const bedDistribution: NamedCountItem[] = [
    { name: "Occupied", value: occupiedBeds, color: CHART_PALETTE.brand },
    { name: "Available", value: availableBeds, color: CHART_PALETTE.success },
    { name: "Reserved", value: reservedBeds, color: CHART_PALETTE.warning },
    { name: "Maintenance", value: maintenanceBeds, color: CHART_PALETTE.error },
    { name: "Inactive", value: inactiveBeds, color: CHART_PALETTE.neutral },
  ].filter((i) => i.value > 0);

  const monthKeys = buildReportMonthKeys(
    range,
    scoped.map((p) => p.createdAt),
    referenceDateIso,
  );
  const growthSeries = buildCumulativeGrowth(
    monthKeys,
    scoped.map((p) => p.createdAt),
  );

  return {
    totalProperties: scoped.length,
    activeProperties,
    inactiveProperties,
    underSetupProperties,
    totalFloors,
    totalRooms,
    totalBeds,
    occupiedBeds,
    availableBeds,
    reservedBeds,
    maintenanceBeds,
    inactiveBeds,
    byStatus,
    byLocation,
    bedDistribution,
    growthSeries,
    rows,
  };
}

// =====================================================================
// 4. Tenant Report
// =====================================================================
export function computeTenantReport(params: {
  customers: readonly Customer[];
  properties: readonly Property[];
  beds: readonly Bed[];
  tenants: readonly Tenant[];
  filters: ReportFilters;
  range: ReportDateRange;
  referenceDateIso: string;
}): TenantReport {
  const { customers, properties, beds, tenants, filters, range, referenceDateIso } =
    params;

  const customerMap = new Map(customers.map((c) => [c.id, c]));
  const propertyMap = new Map(properties.map((p) => [p.id, p]));

  const scopedProps = properties.filter((p) =>
    matchesCustomerProperty(p.customerId, p.id, filters),
  );
  const scopedPropIds = new Set(scopedProps.map((p) => p.id));

  const scopedTenants = tenants.filter((t) =>
    matchesCustomerProperty(
      t.accommodation.customerId,
      t.accommodation.propertyId,
      filters,
    ),
  );

  const statusCounts: Record<TenancyStatus, number> = {
    active: 0,
    upcoming: 0,
    notice_period: 0,
    moved_out: 0,
    cancelled: 0,
  };
  const byPropMap = new Map<string, number>();

  for (const t of scopedTenants) {
    statusCounts[t.tenancy.status] += 1;
    byPropMap.set(
      t.accommodation.propertyId,
      (byPropMap.get(t.accommodation.propertyId) ?? 0) + 1,
    );
  }

  const monthKeys = buildReportMonthKeys(
    range,
    scopedTenants.map((t) => t.tenancy.joiningDate),
    referenceDateIso,
  );

  const rawGrowth = buildCumulativeGrowth(
    monthKeys,
    scopedTenants.map((t) => t.tenancy.joiningDate),
  );
  const growthSeries = rawGrowth.map((pt) => ({
    monthKey: pt.monthKey,
    label: pt.label,
    added: pt.count,
    cumulative: pt.cumulative,
  }));

  // Bed capacity available per month based on each property's createdAt month
  const activeBedsByProp = new Map<string, number>();
  for (const b of beds) {
    if (!scopedPropIds.has(b.propertyId)) continue;
    if (b.status === "inactive") continue;
    activeBedsByProp.set(
      b.propertyId,
      (activeBedsByProp.get(b.propertyId) ?? 0) + 1,
    );
  }

  const occupancyTrend = monthKeys.map((monthKey) => {
    const occupyingTenants = scopedTenants.filter((t) => {
      if (t.tenancy.status === "cancelled" || t.tenancy.status === "upcoming") {
        return false;
      }
      const joinMk = t.tenancy.joiningDate.slice(0, 7);
      if (!joinMk || joinMk > monthKey) return false;
      if (t.tenancy.actualMoveOutDate) {
        const outMk = t.tenancy.actualMoveOutDate.slice(0, 7);
        if (outMk && outMk < monthKey) return false;
      }
      return isOccupyingStatus(t.tenancy.status) || Boolean(t.tenancy.actualMoveOutDate);
    }).length;

    let registeredBeds = 0;
    for (const prop of scopedProps) {
      if (prop.createdAt.slice(0, 7) <= monthKey) {
        registeredBeds += activeBedsByProp.get(prop.id) ?? 0;
      }
    }

    const occupancyPct =
      registeredBeds > 0
        ? Math.min(100, Math.round((occupyingTenants / registeredBeds) * 100))
        : 0;

    return {
      monthKey,
      label: formatMonthShortLabel(monthKey),
      occupyingTenants,
      registeredBeds,
      occupancyPct,
    };
  });

  const byStatus: NamedCountItem[] = [
    { name: "Active", value: statusCounts.active, color: CHART_PALETTE.success },
    { name: "Upcoming", value: statusCounts.upcoming, color: CHART_PALETTE.brand },
    { name: "Notice Period", value: statusCounts.notice_period, color: CHART_PALETTE.warning },
    { name: "Moved Out", value: statusCounts.moved_out, color: CHART_PALETTE.slate },
    { name: "Cancelled", value: statusCounts.cancelled, color: CHART_PALETTE.error },
  ].filter((item) => item.value > 0);

  const byProperty = Array.from(byPropMap.entries())
    .map(([propertyId, count]) => {
      const prop = propertyMap.get(propertyId);
      const cust = prop ? customerMap.get(prop.customerId) : undefined;
      return {
        propertyId,
        propertyName: prop?.name ?? propertyId,
        customerName: cust?.ownerName ?? "Unknown",
        count,
      };
    })
    .sort((a, b) => b.count - a.count);

  const rows = scopedTenants.map((t) => ({
    id: t.id,
    fullName: t.fullName,
    customerName: customerMap.get(t.accommodation.customerId)?.ownerName ?? "—",
    propertyName: propertyMap.get(t.accommodation.propertyId)?.name ?? "—",
    joiningDate: t.tenancy.joiningDate,
    status: TENANCY_STATUS_LABELS[t.tenancy.status],
    statusKey: t.tenancy.status,
  }));

  return {
    totalTenants: scopedTenants.length,
    activeTenants: statusCounts.active,
    upcomingMoveIns: statusCounts.upcoming,
    noticePeriodTenants: statusCounts.notice_period,
    movedOutTenants: statusCounts.moved_out,
    cancelledTenants: statusCounts.cancelled,
    growthSeries,
    occupancyTrend,
    byStatus,
    byProperty,
    rows,
  };
}

// =====================================================================
// 5. Subscription Report
// =====================================================================
export function computeSubscriptionReport(params: {
  customers: readonly Customer[];
  properties: readonly Property[];
  subscriptions: readonly SubscriptionRecord[];
  filters: ReportFilters;
  range: ReportDateRange;
  referenceDateIso: string;
}): SubscriptionReport {
  const { customers, properties, subscriptions, filters, range, referenceDateIso } =
    params;

  const customerMap = new Map(customers.map((c) => [c.id, c]));

  const scoped = subscriptions.filter((s) => {
    if (filters.customerId && s.customerId !== filters.customerId) return false;
    if (filters.propertyId) {
      const prop = properties.find((p) => p.id === filters.propertyId);
      if (!prop || prop.customerId !== s.customerId) return false;
    }
    if (filters.subscriptionStatus && s.status !== filters.subscriptionStatus) {
      return false;
    }
    return true;
  });

  const statusCounts: Record<SubscriptionLifecycleStatus, number> = {
    active: 0,
    pending: 0,
    expired: 0,
    cancelled: 0,
  };
  const planCounts = new Map<string, number>();

  for (const s of scoped) {
    statusCounts[s.status] += 1;
    planCounts.set(s.planName, (planCounts.get(s.planName) ?? 0) + 1);
  }

  // Renewals occurring in the selected date range (subscriptions whose renewalDate falls inside range)
  const renewalsInPeriod = scoped.filter(
    (s) => s.renewalDate && isDateInRange(s.renewalDate, range),
  ).length;

  const monthKeys = buildReportMonthKeys(
    range,
    scoped.flatMap((s) => (s.renewalDate ? [s.startDate, s.renewalDate] : [s.startDate])),
    referenceDateIso,
  );

  const rawGrowth = buildCumulativeGrowth(
    monthKeys,
    scoped.map((s) => s.startDate),
  );
  const growthSeries = rawGrowth.map((pt) => ({
    monthKey: pt.monthKey,
    label: pt.label,
    created: pt.count,
    cumulative: pt.cumulative,
  }));

  const renewalMonthMap = countMonthlyMap(
    scoped.map((s) => s.renewalDate ?? "").filter(Boolean),
  );
  const monthlyRenewals = monthKeys.map((monthKey) => ({
    monthKey,
    label: formatMonthShortLabel(monthKey),
    renewals: renewalMonthMap.get(monthKey) ?? 0,
  }));

  const byStatus: NamedCountItem[] = [
    { name: "Active", value: statusCounts.active, color: CHART_PALETTE.success },
    { name: "Pending", value: statusCounts.pending, color: CHART_PALETTE.warning },
    { name: "Expired", value: statusCounts.expired, color: CHART_PALETTE.error },
    { name: "Cancelled", value: statusCounts.cancelled, color: CHART_PALETTE.neutral },
  ].filter((i) => i.value > 0);

  const planColors = [CHART_PALETTE.brand, CHART_PALETTE.brandMid, CHART_PALETTE.brandSoft, CHART_PALETTE.slate];
  const byPlan: NamedCountItem[] = Array.from(planCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], idx) => ({
      name,
      value,
      color: planColors[idx % planColors.length],
    }));

  const rows = scoped.map((s) => {
    const cust = customerMap.get(s.customerId);
    const daysUntilRenewal = s.renewalDate
      ? diffDaysIso(referenceDateIso, s.renewalDate)
      : null;
    return {
      id: s.id,
      customerId: s.customerId,
      customerName: cust?.ownerName ?? "Unknown",
      businessName: cust?.businessName ?? "—",
      planName: s.planName,
      billingCycle: s.billingCycle,
      amountInr: s.amountInr,
      status: s.status,
      renewalDate: s.renewalDate,
      daysUntilRenewal,
    };
  });

  // Upcoming expirations: active subscriptions renewing in the next 90 days from reference date (or later)
  const upcomingExpirations = rows
    .filter(
      (r) =>
        r.status === "active" &&
        r.daysUntilRenewal !== null &&
        r.daysUntilRenewal >= 0,
    )
    .sort((a, b) => (a.daysUntilRenewal ?? 9999) - (b.daysUntilRenewal ?? 9999));

  return {
    totalSubscriptions: scoped.length,
    activeSubscriptions: statusCounts.active,
    pendingSubscriptions: statusCounts.pending,
    expiredSubscriptions: statusCounts.expired,
    cancelledSubscriptions: statusCounts.cancelled,
    suspendedSubscriptions: 0,
    renewalsInPeriod,
    upcomingExpirationsCount: upcomingExpirations.length,
    byStatus,
    byPlan,
    growthSeries,
    monthlyRenewals,
    upcomingExpirations,
    rows,
  };
}

// =====================================================================
// 6. Revenue Report (Strictly BinRo Software Subscription Revenue)
// =====================================================================
export function computeRevenueReport(params: {
  customers: readonly Customer[];
  properties: readonly Property[];
  payments: readonly PaymentRecord[];
  refunds: readonly RefundRecord[];
  filters: ReportFilters;
  range: ReportDateRange;
  referenceDateIso: string;
}): RevenueReport {
  const { customers, properties, payments, refunds, filters, range, referenceDateIso } =
    params;

  const customerMap = new Map(customers.map((c) => [c.id, c]));

  const scopedPayments = payments.filter((p) => {
    if (filters.customerId && p.customerId !== filters.customerId) return false;
    if (filters.propertyId) {
      const prop = properties.find((pr) => pr.id === filters.propertyId);
      if (!prop || prop.customerId !== p.customerId) return false;
    }
    if (filters.paymentStatus && p.status !== filters.paymentStatus) return false;
    if (filters.paymentMethod && p.method !== filters.paymentMethod) return false;
    return isDateInRange(p.paymentDate, range);
  });

  const paymentById = new Map(payments.map((p) => [p.id, p]));
  const scopedRefunds = refunds.filter((r) => {
    const parent = paymentById.get(r.paymentId);
    if (!parent) return false;
    if (filters.customerId && r.customerId !== filters.customerId) return false;
    if (filters.propertyId) {
      const prop = properties.find((pr) => pr.id === filters.propertyId);
      if (!prop || prop.customerId !== r.customerId) return false;
    }
    if (filters.paymentStatus && parent.status !== filters.paymentStatus) return false;
    if (filters.paymentMethod && parent.method !== filters.paymentMethod) return false;
    return isDateInRange(r.refundDate, range);
  });

  const monthKeys = buildReportMonthKeys(
    range,
    [
      ...scopedPayments.map((p) => p.paymentDate),
      ...scopedRefunds.map((r) => r.refundDate),
    ],
    referenceDateIso,
  );

  const bucketMap = new Map<
    string,
    {
      monthKey: string;
      label: string;
      grossVerified: number;
      refunds: number;
      netRevenue: number;
      pendingAmount: number;
      rejectedAmount: number;
      failedAmount: number;
    }
  >();

  for (const monthKey of monthKeys) {
    bucketMap.set(monthKey, {
      monthKey,
      label: formatMonthShortLabel(monthKey),
      grossVerified: 0,
      refunds: 0,
      netRevenue: 0,
      pendingAmount: 0,
      rejectedAmount: 0,
      failedAmount: 0,
    });
  }

  const methodMap = new Map<
    PaymentMethod,
    {
      method: PaymentMethod;
      label: string;
      verifiedAmount: number;
      refundedAmount: number;
      netAmount: number;
      count: number;
      color: string;
    }
  >();
  for (const method of Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]) {
    methodMap.set(method, {
      method,
      label: PAYMENT_METHOD_LABELS[method],
      verifiedAmount: 0,
      refundedAmount: 0,
      netAmount: 0,
      count: 0,
      color: PAYMENT_METHOD_COLORS[method],
    });
  }

  let verifiedPaymentCount = 0;
  let grossVerifiedRevenue = 0;
  let pendingPaymentAmount = 0;
  let pendingPaymentCount = 0;
  let rejectedPaymentAmount = 0;
  let rejectedPaymentCount = 0;
  let failedPaymentAmount = 0;
  let failedPaymentCount = 0;

  for (const p of scopedPayments) {
    const bucket = bucketMap.get(p.paymentDate.slice(0, 7));
    if (isReceivedRevenueStatus(p.status)) {
      verifiedPaymentCount += 1;
      grossVerifiedRevenue += p.amountInr;
      if (bucket) bucket.grossVerified += p.amountInr;
      const mItem = methodMap.get(p.method);
      if (mItem) {
        mItem.verifiedAmount += p.amountInr;
        mItem.count += 1;
      }
    } else if (p.status === "pending_verification") {
      pendingPaymentAmount += p.amountInr;
      pendingPaymentCount += 1;
      if (bucket) bucket.pendingAmount += p.amountInr;
    } else if (p.status === "rejected") {
      rejectedPaymentAmount += p.amountInr;
      rejectedPaymentCount += 1;
      if (bucket) bucket.rejectedAmount += p.amountInr;
    } else if (p.status === "failed") {
      failedPaymentAmount += p.amountInr;
      failedPaymentCount += 1;
      if (bucket) bucket.failedAmount += p.amountInr;
    }
  }

  let totalRefunds = 0;
  const refundByPaymentId = new Map<string, number>();
  for (const r of scopedRefunds) {
    totalRefunds += r.amountInr;
    refundByPaymentId.set(
      r.paymentId,
      (refundByPaymentId.get(r.paymentId) ?? 0) + r.amountInr,
    );
    const bucket = bucketMap.get(r.refundDate.slice(0, 7));
    if (bucket) bucket.refunds += r.amountInr;
    const parent = paymentById.get(r.paymentId);
    if (parent) {
      const mItem = methodMap.get(parent.method);
      if (mItem) mItem.refundedAmount += r.amountInr;
    }
  }

  const monthlySeries = monthKeys.map((key) => {
    const pt = bucketMap.get(key)!;
    return {
      ...pt,
      netRevenue: Math.max(0, pt.grossVerified - pt.refunds),
    };
  });

  const byMethod = Array.from(methodMap.values()).map((item) => ({
    ...item,
    netAmount: Math.max(0, item.verifiedAmount - item.refundedAmount),
  }));

  const netRevenue = Math.max(0, grossVerifiedRevenue - totalRefunds);

  const verifiedVsPending = [
    {
      name: "Net Verified Revenue",
      amount: netRevenue,
      count: verifiedPaymentCount,
      color: CHART_PALETTE.success,
    },
    {
      name: "Pending Verification",
      amount: pendingPaymentAmount,
      count: pendingPaymentCount,
      color: CHART_PALETTE.warning,
    },
    {
      name: "Refunded",
      amount: totalRefunds,
      count: scopedRefunds.length,
      color: CHART_PALETTE.slate,
    },
    {
      name: "Rejected / Failed",
      amount: rejectedPaymentAmount + failedPaymentAmount,
      count: rejectedPaymentCount + failedPaymentCount,
      color: CHART_PALETTE.error,
    },
  ];

  const rows = scopedPayments
    .map((p) => {
      const cust = customerMap.get(p.customerId);
      const countedAsRevenue = isReceivedRevenueStatus(p.status);
      const refundedInr = refundByPaymentId.get(p.id) ?? 0;
      const netImpactInr = countedAsRevenue
        ? Math.max(0, p.amountInr - refundedInr)
        : 0;
      return {
        id: p.id,
        invoiceRef: p.invoiceRef,
        customerName: cust?.ownerName ?? "Unknown",
        businessName: cust?.businessName ?? "—",
        subscriptionId: p.subscriptionId,
        paymentDate: p.paymentDate,
        method: p.method,
        status: p.status,
        amountInr: p.amountInr,
        refundedInr,
        netImpactInr,
        countedAsRevenue,
      };
    })
    .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));

  return {
    verifiedPaymentCount,
    grossVerifiedRevenue,
    totalRefunds,
    refundCount: scopedRefunds.length,
    netRevenue,
    pendingPaymentAmount,
    pendingPaymentCount,
    rejectedPaymentAmount,
    rejectedPaymentCount,
    failedPaymentAmount,
    failedPaymentCount,
    monthlySeries,
    byMethod,
    verifiedVsPending,
    rows,
  };
}

// =====================================================================
// 7. Support Report
// =====================================================================
export function computeSupportReport(params: {
  customers: readonly Customer[];
  properties: readonly Property[];
  tickets: readonly SupportTicket[];
  admins: readonly DemoSupportAdmin[];
  filters: ReportFilters;
  range: ReportDateRange;
  referenceDateIso: string;
}): SupportReport {
  const { customers, properties, tickets, admins, filters, range, referenceDateIso } =
    params;

  const customerMap = new Map(customers.map((c) => [c.id, c]));
  const propertyMap = new Map(properties.map((p) => [p.id, p]));
  const adminMap = new Map(admins.map((a) => [a.id, a]));

  const scoped = tickets.filter((t) => {
    if (!matchesCustomerProperty(t.customerId, t.propertyId, filters)) return false;
    if (filters.ticketStatus && t.status !== filters.ticketStatus) return false;
    if (filters.ticketPriority && t.priority !== filters.ticketPriority) return false;
    return isDateInRange(t.createdAt, range);
  });

  const statusCounts: Record<TicketStatus, number> = {
    open: 0,
    in_progress: 0,
    waiting_for_customer: 0,
    resolved: 0,
    closed: 0,
  };
  const priorityCounts: Record<TicketPriority, number> = {
    low: 0,
    medium: 0,
    high: 0,
    urgent: 0,
  };
  const categoryCounts = new Map<TicketCategory, number>();
  const adminWorkload = new Map<
    string,
    { adminId: string | null; adminName: string; role: string; totalAssigned: number; activeOpen: number; resolvedOrClosed: number }
  >();

  let resolutionHoursSum = 0;
  let resolvedWithTimestampCount = 0;

  for (const t of scoped) {
    statusCounts[t.status] += 1;
    priorityCounts[t.priority] += 1;
    categoryCounts.set(t.category, (categoryCounts.get(t.category) ?? 0) + 1);

    const aKey = t.assignedAdminId ?? "__unassigned__";
    const adminInfo = t.assignedAdminId ? adminMap.get(t.assignedAdminId) : undefined;
    const existing = adminWorkload.get(aKey) ?? {
      adminId: t.assignedAdminId,
      adminName: adminInfo?.name ?? "Unassigned",
      role: adminInfo?.role ?? "Queue",
      totalAssigned: 0,
      activeOpen: 0,
      resolvedOrClosed: 0,
    };
    existing.totalAssigned += 1;
    if (isActiveOpenTicket(t.status)) existing.activeOpen += 1;
    else existing.resolvedOrClosed += 1;
    adminWorkload.set(aKey, existing);

    if (t.resolvedAt) {
      const startMs = parseDateTimeMs(t.createdAt);
      const endMs = parseDateTimeMs(t.resolvedAt);
      if (startMs !== null && endMs !== null && endMs >= startMs) {
        resolutionHoursSum += (endMs - startMs) / 3_600_000;
        resolvedWithTimestampCount += 1;
      }
    }
  }

  const avgResolutionHours =
    resolvedWithTimestampCount > 0
      ? resolutionHoursSum / resolvedWithTimestampCount
      : null;

  const monthKeys = buildReportMonthKeys(
    range,
    scoped.map((t) => extractIsoDate(t.createdAt)),
    referenceDateIso,
  );
  const createdMap = countMonthlyMap(scoped.map((t) => t.createdAt));
  const createdOverTime = monthKeys.map((monthKey) => ({
    monthKey,
    label: formatMonthShortLabel(monthKey),
    count: createdMap.get(monthKey) ?? 0,
  }));

  const byStatus: NamedCountItem[] = [
    { name: "Open", value: statusCounts.open, color: CHART_PALETTE.brand },
    { name: "In Progress", value: statusCounts.in_progress, color: CHART_PALETTE.warning },
    { name: "Waiting for Customer", value: statusCounts.waiting_for_customer, color: CHART_PALETTE.slate },
    { name: "Resolved", value: statusCounts.resolved, color: CHART_PALETTE.success },
    { name: "Closed", value: statusCounts.closed, color: CHART_PALETTE.neutral },
  ].filter((i) => i.value > 0);

  const byPriority: NamedCountItem[] = [
    { name: "Urgent", value: priorityCounts.urgent, color: CHART_PALETTE.error },
    { name: "High", value: priorityCounts.high, color: CHART_PALETTE.warning },
    { name: "Medium", value: priorityCounts.medium, color: CHART_PALETTE.brand },
    { name: "Low", value: priorityCounts.low, color: CHART_PALETTE.neutral },
  ].filter((i) => i.value > 0);

  const byCategory = Array.from(categoryCounts.entries())
    .map(([category, count]) => ({
      category,
      name: TICKET_CATEGORY_LABELS[category],
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const byAdmin = Array.from(adminWorkload.values()).sort(
    (a, b) => b.totalAssigned - a.totalAssigned,
  );

  const rows = scoped
    .map((t) => ({
      id: t.id,
      subject: t.subject,
      customerName: customerMap.get(t.customerId)?.ownerName ?? "Unknown",
      propertyName: t.propertyId
        ? (propertyMap.get(t.propertyId)?.name ?? "—")
        : "General",
      category: t.category,
      priority: t.priority,
      status: t.status,
      assigneeName: t.assignedAdminId
        ? (adminMap.get(t.assignedAdminId)?.name ?? "Unassigned")
        : "Unassigned",
      createdAt: t.createdAt,
      resolvedAt: t.resolvedAt,
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    totalTickets: scoped.length,
    openTickets: statusCounts.open,
    inProgressTickets: statusCounts.in_progress,
    waitingForCustomerTickets: statusCounts.waiting_for_customer,
    resolvedTickets: statusCounts.resolved,
    closedTickets: statusCounts.closed,
    highPriorityTickets: priorityCounts.high,
    urgentTickets: priorityCounts.urgent,
    avgResolutionHours,
    resolvedWithTimestampCount,
    createdOverTime,
    byStatus,
    byPriority,
    byCategory,
    byAdmin,
    rows,
  };
}

// =====================================================================
// Export Helpers (CSV, Excel .xlsx via existing xlsx package, Print)
// =====================================================================
export function getExportPayloadForCategory(params: {
  category: ReportCategoryKey;
  overview: BusinessOverviewReport;
  customerReport: CustomerReport;
  propertyReport: PropertyReport;
  tenantReport: TenantReport;
  subscriptionReport: SubscriptionReport;
  revenueReport: RevenueReport;
  supportReport: SupportReport;
}): ReportExportPayload {
  const {
    category,
    overview,
    customerReport,
    propertyReport,
    tenantReport,
    subscriptionReport,
    revenueReport,
    supportReport,
  } = params;

  const meta = REPORT_CATEGORIES.find((c) => c.key === category) ?? REPORT_CATEGORIES[0];

  if (category === "overview") {
    return {
      filenameBase: meta.filenameBase,
      sheetName: "Business Overview",
      rows: overview.monthlySeries.map((pt) => ({
        Month: pt.label,
        "New Customers": pt.customers,
        "New Properties": pt.properties,
        "New Tenants": pt.tenants,
        "New Subscriptions": pt.subscriptions,
        "Net Verified Revenue (INR)": pt.verifiedRevenue,
      })),
    };
  }

  if (category === "customers") {
    return {
      filenameBase: meta.filenameBase,
      sheetName: "Customers",
      rows: customerReport.rows.map((r) => ({
        "Customer ID": r.customer.id,
        "Owner Name": r.customer.ownerName,
        "Business Name": r.customer.businessName,
        City: r.customer.city,
        State: r.customer.state,
        "Properties Count": r.propertyCount,
        "Subscription Status": SUBSCRIPTION_STATUS_LABELS[r.subscriptionStatus],
        "Account Status": ACCOUNT_STATUS_LABELS[r.accountStatus],
        "Joined Date": r.joinedDate,
      })),
    };
  }

  if (category === "properties") {
    return {
      filenameBase: meta.filenameBase,
      sheetName: "Properties",
      rows: propertyReport.rows.map((r) => ({
        "Property ID": r.property.id,
        Property: r.property.name,
        Customer: r.customerName,
        Business: r.customerBusiness,
        City: r.property.address.city,
        State: r.property.address.state,
        Status: PROPERTY_STATUS_LABELS[r.property.status],
        Floors: r.floorCount,
        Rooms: r.roomCount,
        "Total Beds": r.totalBeds,
        "Occupied Beds": r.occupiedBeds,
        "Available Beds": r.availableBeds,
        "Reserved Beds": r.reservedBeds,
        "Maintenance Beds": r.maintenanceBeds,
        "Inactive Beds": r.inactiveBeds,
        "Occupancy % (excl. inactive)": r.occupancyRate,
      })),
    };
  }

  if (category === "tenants") {
    return {
      filenameBase: meta.filenameBase,
      sheetName: "Tenants",
      rows: tenantReport.rows.map((r) => ({
        "Tenant ID": r.id,
        "Tenant Name": r.fullName,
        Customer: r.customerName,
        Property: r.propertyName,
        Status: r.status,
        "Joining Date": r.joiningDate,
      })),
    };
  }

  if (category === "subscriptions") {
    return {
      filenameBase: meta.filenameBase,
      sheetName: "Subscriptions",
      rows: subscriptionReport.rows.map((r) => ({
        "Subscription ID": r.id,
        Customer: r.customerName,
        Business: r.businessName,
        Plan: r.planName,
        "Billing Cycle": SUBSCRIPTION_BILLING_CYCLE_LABELS[r.billingCycle],
        "Plan Amount (INR)": r.amountInr,
        Status: SUBSCRIPTION_LIFECYCLE_LABELS[r.status],
        "Renewal Date": r.renewalDate ?? "—",
      })),
    };
  }

  if (category === "revenue") {
    return {
      filenameBase: meta.filenameBase,
      sheetName: "Revenue",
      rows: revenueReport.rows.map((r) => ({
        "Payment ID": r.id,
        Invoice: r.invoiceRef,
        Customer: r.customerName,
        Business: r.businessName,
        Subscription: r.subscriptionId ?? "—",
        "Payment Date": r.paymentDate,
        Method: PAYMENT_METHOD_LABELS[r.method],
        "Payment Status": PAYMENT_STATUS_LABELS[r.status],
        "Amount (INR)": r.amountInr,
        "Refunded (INR)": r.refundedInr,
        "Net Revenue Impact (INR)": r.netImpactInr,
        "Counted As Revenue": r.countedAsRevenue ? "Yes" : "No",
      })),
    };
  }

  return {
    filenameBase: meta.filenameBase,
    sheetName: "Support Tickets",
    rows: supportReport.rows.map((r) => ({
      "Ticket ID": r.id,
      Subject: r.subject,
      Customer: r.customerName,
      Property: r.propertyName,
      Category: TICKET_CATEGORY_LABELS[r.category],
      Priority: TICKET_PRIORITY_LABELS[r.priority],
      Status: TICKET_STATUS_LABELS[r.status],
      Assignee: r.assigneeName,
      "Created At": r.createdAt,
      "Resolved At": r.resolvedAt ?? "—",
    })),
  };
}

export function exportRowsToCsv(payload: ReportExportPayload): void {
  const safeRows =
    payload.rows.length > 0 ? payload.rows : [{ Message: "No records match the current filters." }];
  const sheet = XLSX.utils.json_to_sheet(safeRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, payload.sheetName);
  XLSX.writeFile(workbook, `${payload.filenameBase}.csv`, { bookType: "csv" });
}

export function exportRowsToXlsx(payload: ReportExportPayload): void {
  const safeRows =
    payload.rows.length > 0 ? payload.rows : [{ Message: "No records match the current filters." }];
  const sheet = XLSX.utils.json_to_sheet(safeRows);

  // Set readable column widths based on header/content length
  const headers = Object.keys(safeRows[0] ?? {});
  sheet["!cols"] = headers.map((header) => {
    let maxLen = header.length;
    for (const row of safeRows) {
      const len = String(row[header] ?? "").length;
      if (len > maxLen) maxLen = len;
    }
    return { wch: Math.min(Math.max(maxLen + 2, 12), 42) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, payload.sheetName);
  XLSX.writeFile(workbook, `${payload.filenameBase}.xlsx`);
}
