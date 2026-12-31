import type {
  DateFormatOption,
  ExportDatasetType,
  NumberFormatOption,
  RefundRecordingPreference,
  SettingsSectionMeta,
  SupportAssignmentPreference,
  SystemSettings,
  TimeFormatOption,
} from "@/types";
import type { TicketCategory } from "@/types";

export const SETTINGS_STORAGE_KEY = "binro_admin_system_settings_v1";
export const SETTINGS_EXPORT_HISTORY_KEY = "binro_admin_export_history_v1";

export const ALL_TICKET_CATEGORIES: readonly TicketCategory[] = [
  "technical_issue",
  "login_account",
  "tenant_management",
  "property_rooms",
  "finance_payments",
  "subscription_billing",
  "onboarding_assistance",
  "feature_request",
  "bug_report",
  "other",
] as const;

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  general: {
    applicationName: "BinRo Admin",
    companyName: "BinRo",
    logoPlaceholderLabel: "BR",
    supportEmail: "",
    supportPhone: "",
    defaultLanguage: "en-IN",
  },
  business: {
    businessName: "BinRo",
    registeredBusinessName: "",
    businessEmail: "",
    contactPhone: "",
    website: "",
    businessAddress: "",
    city: "",
    state: "",
    pinCode: "",
    country: "India",
    gstin: "",
    businessLogoLabel: "BR",
  },
  regional: {
    country: "India",
    currency: "INR",
    currencySymbol: "₹",
    timeZone: "Asia/Kolkata",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "12h",
    numberFormat: "en-IN",
  },
  notifications: {
    newCustomer: true,
    newOnboarding: true,
    pendingPayment: true,
    upcomingSubscriptionExpiry: true,
    newSupportTicket: true,
    urgentSupportTicket: true,
    adminAccountPermissionChanges: true,
  },
  customer_onboarding: {
    defaultCustomerAccountStatus: "active",
    allowMultiplePropertiesPerCustomer: true,
    defaultPropertyStatus: "under_setup",
  },
  subscriptions: {
    defaultBillingCycle: "monthly",
    defaultSubscriptionStatus: "pending",
    expiryReminderEnabled: true,
    expiryReminderDaysBefore: 7,
    renewalReminderEnabled: true,
    allowCustomNegotiatedPricing: true,
    allowManualExtensions: true,
  },
  payments: {
    acceptedMethods: ["upi", "bank_transfer", "cash", "other"],
    defaultMethod: "upi",
    manualUpiVerificationEnabled: true,
    requireTransactionRefForUpi: true,
    requireVerificationBeforeRevenue: true,
    refundRecordingPreference: "enabled",
  },
  support: {
    defaultPriority: "medium",
    defaultStatus: "open",
    availableCategories: [...ALL_TICKET_CATEGORIES],
    allowTicketReassignment: true,
    requireResolutionNote: true,
    defaultAssignmentPreference: "unassigned",
  },
  updatedAt: "2026-12-31 09:00",
};

export const SETTINGS_SECTIONS: readonly SettingsSectionMeta[] = [
  {
    key: "general",
    label: "General Settings",
    shortLabel: "General",
    description:
      "Application identity, support contact placeholders, language, and default display preferences.",
    group: "platform",
  },
  {
    key: "business",
    label: "Business Information",
    shortLabel: "Business",
    description:
      "BinRo's own organization details, contact info, address, and optional tax registration.",
    group: "platform",
  },
  {
    key: "regional",
    label: "Regional Settings",
    shortLabel: "Regional",
    description:
      "Country, currency display, time zone, date, time, and number formatting defaults.",
    group: "platform",
  },
  {
    key: "notifications",
    label: "Notification Preferences",
    shortLabel: "Notifications",
    description:
      "Configurable alert preferences for admin workflows (delivery integrations not connected yet).",
    group: "platform",
  },
  {
    key: "customer_onboarding",
    label: "Customer & Setup Settings",
    shortLabel: "Setup",
    description:
      "Default account and property statuses plus multi-property preferences.",
    group: "operations",
  },
  {
    key: "subscriptions",
    label: "Subscription Settings",
    shortLabel: "Subscriptions",
    description:
      "Default billing cycle, initial status, reminder toggles, and manual adjustment preferences.",
    group: "operations",
  },
  {
    key: "payments",
    label: "Payment Settings",
    shortLabel: "Payments",
    description:
      "Accepted manual payment methods, UPI verification preferences, revenue rules, and refunds.",
    group: "operations",
  },
  {
    key: "support",
    label: "Support Settings",
    shortLabel: "Support",
    description:
      "Default ticket priority and status, active categories, reassignment, and resolution rules.",
    group: "operations",
  },
  {
    key: "data_export",
    label: "Data & Export Settings",
    shortLabel: "Data & Export",
    description:
      "Generate CSV exports of demo datasets and review recent export history.",
    group: "data_system",
  },
  {
    key: "system",
    label: "System Information",
    shortLabel: "System Info",
    description:
      "Application version, runtime environment, framework stack, and configuration status.",
    group: "data_system",
  },
] as const;

export const LANGUAGE_OPTIONS = [
  { value: "en-IN", label: "English (India)" },
  { value: "en-US", label: "English (International)" },
] as const;

export const COUNTRY_OPTIONS = [{ value: "India", label: "India" }] as const;

export const CURRENCY_OPTIONS = [
  { value: "INR", label: "INR — Indian Rupee (₹)" },
] as const;

export const TIMEZONE_OPTIONS = [
  { value: "Asia/Kolkata", label: "Asia/Kolkata (IST, UTC+05:30)" },
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
] as const;

export const DATE_FORMAT_OPTIONS: ReadonlyArray<{
  value: DateFormatOption;
  label: string;
}> = [
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY (31/12/2026)" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY (12/31/2026)" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (2026-12-31)" },
];

export const TIME_FORMAT_OPTIONS: ReadonlyArray<{
  value: TimeFormatOption;
  label: string;
}> = [
  { value: "12h", label: "12-hour (02:30 PM)" },
  { value: "24h", label: "24-hour (14:30)" },
];

export const NUMBER_FORMAT_OPTIONS: ReadonlyArray<{
  value: NumberFormatOption;
  label: string;
}> = [
  { value: "en-IN", label: "Indian (1,25,000)" },
  { value: "en-US", label: "International (125,000)" },
];

export const REMINDER_DAYS_OPTIONS = [
  { value: "3", label: "3 days before expiry" },
  { value: "7", label: "7 days before expiry" },
  { value: "14", label: "14 days before expiry" },
  { value: "30", label: "30 days before expiry" },
] as const;

export const REFUND_PREFERENCE_OPTIONS: ReadonlyArray<{
  value: RefundRecordingPreference;
  label: string;
}> = [
  { value: "enabled", label: "Enabled" },
  {
    value: "restricted_super_admin",
    label: "Restricted to Owner only",
  },
  { value: "disabled", label: "Disabled for new recordings" },
];

export const SUPPORT_ASSIGNMENT_PREFERENCE_OPTIONS: ReadonlyArray<{
  value: SupportAssignmentPreference;
  label: string;
}> = [
  { value: "unassigned", label: "Leave unassigned for triage" },
  { value: "manual_by_admin", label: "Assign manually on ticket creation" },
  {
    value: "round_robin_placeholder",
    label: "Automatic assignment",
  },
];

export const EXPORT_DATASET_META: ReadonlyArray<{
  type: ExportDatasetType;
  label: string;
  description: string;
  filename: string;
  note: string;
}> = [
  {
    type: "customers",
    label: "Customers",
    description: "PG owner accounts, business type, city, account and setup status.",
    filename: "binro-customers.csv",
    note: "Excludes internal notes.",
  },
  {
    type: "properties",
    label: "Properties",
    description: "Registered PG buildings, owner link, location, room/bed counts, and status.",
    filename: "binro-properties.csv",
    note: "Uses live derived counts.",
  },
  {
    type: "tenants",
    label: "Tenants",
    description: "Tenant records, property/room/bed allocation, move-in date, and tenancy status.",
    filename: "binro-tenants.csv",
    note: "Phone numbers masked for privacy.",
  },
  {
    type: "subscriptions",
    label: "Subscriptions",
    description: "BinRo subscription plans, billing cycles, renewal dates, and lifecycle states.",
    filename: "binro-subscriptions.csv",
    note: "Excludes internal notes.",
  },
  {
    type: "payments",
    label: "Payments",
    description: "BinRo subscription payment ledger, method, verification status, and dates.",
    filename: "binro-payments.csv",
    note: "Excludes proof files and internal notes.",
  },
  {
    type: "activity_logs",
    label: "Activity Logs",
    description: "Unified activity log with actor, module, entity, action type, and timestamp.",
    filename: "binro-activity-logs.csv",
    note: "Standard CSV export schema.",
  },
];
