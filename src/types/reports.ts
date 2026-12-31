import type {
  Customer,
  CustomerAccountStatus,
  CustomerSubscriptionStatus,
  PaymentMethod,
  PaymentStatus,
  Property,
  PropertyStatus,
  SubscriptionBillingCycle,
  SubscriptionLifecycleStatus,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/types";

export type ReportCategoryKey =
  | "overview"
  | "customers"
  | "properties"
  | "tenants"
  | "subscriptions"
  | "revenue"
  | "support";

export type ReportDatePreset =
  | "30d"
  | "3m"
  | "6m"
  | "12m"
  | "ytd"
  | "all"
  | "custom";

export interface ReportDateRange {
  startDate: string | null; // YYYY-MM-DD inclusive
  endDate: string | null; // YYYY-MM-DD inclusive
  label: string;
}

export interface ReportFilters {
  preset: ReportDatePreset;
  customStart: string;
  customEnd: string;
  customerId: string; // "" = all
  propertyId: string; // "" = all
  subscriptionStatus: "" | SubscriptionLifecycleStatus;
  paymentStatus: "" | PaymentStatus;
  paymentMethod: "" | PaymentMethod;
  ticketStatus: "" | TicketStatus;
  ticketPriority: "" | TicketPriority;
}

export interface ReportCategoryMeta {
  key: ReportCategoryKey;
  label: string;
  shortLabel: string;
  description: string;
  filenameBase: string;
}

export interface NamedCountItem {
  name: string;
  value: number;
  color: string;
}

export interface NamedAmountItem {
  name: string;
  amount: number;
  count: number;
  color: string;
}

export interface OverviewMonthlyPoint {
  monthKey: string;
  label: string;
  customers: number;
  properties: number;
  tenants: number;
  subscriptions: number;
  verifiedRevenue: number;
}

export interface BusinessOverviewReport {
  totalCustomers: number;
  activeCustomers: number;
  totalProperties: number;
  totalRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  totalTenants: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
  grossVerifiedRevenue: number;
  totalRefunded: number;
  verifiedNetRevenue: number;
  pendingPaymentsAmount: number;
  pendingPaymentsCount: number;
  openSupportTickets: number;
  highPriorityActiveTickets: number;
  monthlySeries: readonly OverviewMonthlyPoint[];
}

export interface CustomerReportRow {
  customer: Customer;
  propertyCount: number;
  accountStatus: CustomerAccountStatus;
  subscriptionStatus: CustomerSubscriptionStatus;
  joinedDate: string;
}

export interface CustomerReport {
  totalCustomers: number;
  newCustomersInPeriod: number;
  activeCustomers: number;
  inactiveCustomers: number;
  suspendedCustomers: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
  awaitingOnboarding: number;
  growthSeries: ReadonlyArray<{ monthKey: string; label: string; count: number; cumulative: number }>;
  byAccountStatus: readonly NamedCountItem[];
  bySubscriptionStatus: readonly NamedCountItem[];
  byState: readonly NamedCountItem[];
  byRegistrationPeriod: readonly NamedCountItem[];
  rows: readonly CustomerReportRow[];
}

export interface PropertyReportRow {
  property: Property;
  customerName: string;
  customerBusiness: string;
  floorCount: number;
  roomCount: number;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  reservedBeds: number;
  maintenanceBeds: number;
  inactiveBeds: number;
  occupancyRate: number;
}

export interface PropertyReport {
  totalProperties: number;
  activeProperties: number;
  inactiveProperties: number;
  underSetupProperties: number;
  totalFloors: number;
  totalRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  reservedBeds: number;
  maintenanceBeds: number;
  inactiveBeds: number;
  byStatus: readonly NamedCountItem[];
  byLocation: readonly NamedCountItem[];
  bedDistribution: readonly NamedCountItem[];
  growthSeries: ReadonlyArray<{ monthKey: string; label: string; count: number; cumulative: number }>;
  rows: readonly PropertyReportRow[];
}

export interface TenantReport {
  totalTenants: number;
  activeTenants: number;
  upcomingMoveIns: number;
  noticePeriodTenants: number;
  movedOutTenants: number;
  cancelledTenants: number;
  growthSeries: ReadonlyArray<{ monthKey: string; label: string; added: number; cumulative: number }>;
  occupancyTrend: ReadonlyArray<{
    monthKey: string;
    label: string;
    occupyingTenants: number;
    registeredBeds: number;
    occupancyPct: number;
  }>;
  byStatus: readonly NamedCountItem[];
  byProperty: ReadonlyArray<{ propertyId: string; propertyName: string; customerName: string; count: number }>;
  rows: ReadonlyArray<{
    id: string;
    fullName: string;
    customerName: string;
    propertyName: string;
    joiningDate: string;
    status: string;
    statusKey: string;
  }>;
}

export interface SubscriptionExpirationRow {
  id: string;
  customerId: string;
  customerName: string;
  businessName: string;
  planName: string;
  billingCycle: SubscriptionBillingCycle;
  amountInr: number;
  status: SubscriptionLifecycleStatus;
  renewalDate: string | null;
  daysUntilRenewal: number | null;
}

export interface SubscriptionReport {
  totalSubscriptions: number;
  activeSubscriptions: number;
  pendingSubscriptions: number;
  expiredSubscriptions: number;
  cancelledSubscriptions: number;
  suspendedSubscriptions: number; // Explicitly 0 when lifecycle schema has no suspended state
  renewalsInPeriod: number;
  upcomingExpirationsCount: number;
  byStatus: readonly NamedCountItem[];
  byPlan: readonly NamedCountItem[];
  growthSeries: ReadonlyArray<{ monthKey: string; label: string; created: number; cumulative: number }>;
  monthlyRenewals: ReadonlyArray<{ monthKey: string; label: string; renewals: number }>;
  upcomingExpirations: readonly SubscriptionExpirationRow[];
  rows: readonly SubscriptionExpirationRow[];
}

export interface RevenueReportMonthlyPoint {
  monthKey: string;
  label: string;
  grossVerified: number;
  refunds: number;
  netRevenue: number;
  pendingAmount: number;
  rejectedAmount: number;
  failedAmount: number;
}

export interface RevenueReport {
  verifiedPaymentCount: number;
  grossVerifiedRevenue: number;
  totalRefunds: number;
  refundCount: number;
  netRevenue: number;
  pendingPaymentAmount: number;
  pendingPaymentCount: number;
  rejectedPaymentAmount: number;
  rejectedPaymentCount: number;
  failedPaymentAmount: number;
  failedPaymentCount: number;
  monthlySeries: readonly RevenueReportMonthlyPoint[];
  byMethod: ReadonlyArray<{
    method: PaymentMethod;
    label: string;
    verifiedAmount: number;
    refundedAmount: number;
    netAmount: number;
    count: number;
    color: string;
  }>;
  verifiedVsPending: readonly NamedAmountItem[];
  rows: ReadonlyArray<{
    id: string;
    invoiceRef: string;
    customerName: string;
    businessName: string;
    subscriptionId: string | null;
    paymentDate: string;
    method: PaymentMethod;
    status: PaymentStatus;
    amountInr: number;
    refundedInr: number;
    netImpactInr: number;
    countedAsRevenue: boolean;
  }>;
}

export interface SupportAdminWorkloadRow {
  adminId: string | null;
  adminName: string;
  role: string;
  totalAssigned: number;
  activeOpen: number;
  resolvedOrClosed: number;
}

export interface SupportReport {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  waitingForCustomerTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  highPriorityTickets: number;
  urgentTickets: number;
  avgResolutionHours: number | null;
  resolvedWithTimestampCount: number;
  createdOverTime: ReadonlyArray<{ monthKey: string; label: string; count: number }>;
  byStatus: readonly NamedCountItem[];
  byPriority: readonly NamedCountItem[];
  byCategory: ReadonlyArray<{ category: TicketCategory; name: string; count: number }>;
  byAdmin: readonly SupportAdminWorkloadRow[];
  rows: ReadonlyArray<{
    id: string;
    subject: string;
    customerName: string;
    propertyName: string;
    category: TicketCategory;
    priority: TicketPriority;
    status: TicketStatus;
    assigneeName: string;
    createdAt: string;
    resolvedAt: string | null;
  }>;
}

export type ReportExportRow = Record<string, string | number>;

export interface ReportExportPayload {
  filenameBase: string;
  sheetName: string;
  rows: ReportExportRow[];
}

export type PropertyReportSortField =
  | "name"
  | "customerName"
  | "city"
  | "floors"
  | "rooms"
  | "totalBeds"
  | "occupiedBeds"
  | "availableBeds"
  | "occupancyRate"
  | "status";

export type CustomerReportSortField =
  | "ownerName"
  | "businessName"
  | "propertyCount"
  | "subscriptionStatus"
  | "accountStatus"
  | "joinedDate";

export type SubscriptionReportSortField =
  | "id"
  | "customerName"
  | "planName"
  | "amountInr"
  | "renewalDate"
  | "status";

export type { PropertyStatus };
