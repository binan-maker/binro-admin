import type {
  CustomerAccountStatus,
  PaymentMethod,
  PropertyStatus,
  SubscriptionBillingCycle,
  SubscriptionLifecycleStatus,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/types";

export type SettingsSectionKey =
  | "general"
  | "business"
  | "regional"
  | "notifications"
  | "customer_onboarding"
  | "subscriptions"
  | "payments"
  | "support"
  | "data_export"
  | "system";

export type EditableSettingsSectionKey = Exclude<
  SettingsSectionKey,
  "data_export" | "system"
>;

export type DateFormatOption = "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
export type TimeFormatOption = "12h" | "24h";
export type NumberFormatOption = "en-IN" | "en-US";
export type RefundRecordingPreference =
  | "enabled"
  | "restricted_super_admin"
  | "disabled";
export type SupportAssignmentPreference =
  | "unassigned"
  | "manual_by_admin"
  | "round_robin_placeholder";

export interface GeneralSettings {
  applicationName: string;
  companyName: string;
  logoPlaceholderLabel: string;
  supportEmail: string;
  supportPhone: string;
  defaultLanguage: string;
}

export interface BusinessInfoSettings {
  businessName: string;
  registeredBusinessName: string;
  businessEmail: string;
  contactPhone: string;
  website: string;
  businessAddress: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  gstin: string;
  businessLogoLabel: string;
}

export interface RegionalSettings {
  country: string;
  currency: string;
  currencySymbol: string;
  timeZone: string;
  dateFormat: DateFormatOption;
  timeFormat: TimeFormatOption;
  numberFormat: NumberFormatOption;
}

export interface NotificationPreferences {
  newCustomer: boolean;
  newOnboarding: boolean;
  pendingPayment: boolean;
  upcomingSubscriptionExpiry: boolean;
  newSupportTicket: boolean;
  urgentSupportTicket: boolean;
  adminAccountPermissionChanges: boolean;
}

export interface CustomerOnboardingSettings {
  defaultCustomerAccountStatus: CustomerAccountStatus;
  allowMultiplePropertiesPerCustomer: boolean;
  defaultPropertyStatus: PropertyStatus;
}

export interface SubscriptionSettings {
  defaultBillingCycle: SubscriptionBillingCycle;
  defaultSubscriptionStatus: Extract<
    SubscriptionLifecycleStatus,
    "active" | "pending"
  >;
  expiryReminderEnabled: boolean;
  expiryReminderDaysBefore: number;
  renewalReminderEnabled: boolean;
  allowCustomNegotiatedPricing: boolean;
  allowManualExtensions: boolean;
}

export interface PaymentSettings {
  acceptedMethods: PaymentMethod[];
  defaultMethod: PaymentMethod;
  manualUpiVerificationEnabled: boolean;
  requireTransactionRefForUpi: boolean;
  requireVerificationBeforeRevenue: boolean;
  refundRecordingPreference: RefundRecordingPreference;
}

export interface SupportSettings {
  defaultPriority: TicketPriority;
  defaultStatus: Extract<
    TicketStatus,
    "open" | "in_progress" | "waiting_for_customer"
  >;
  availableCategories: TicketCategory[];
  allowTicketReassignment: boolean;
  requireResolutionNote: boolean;
  defaultAssignmentPreference: SupportAssignmentPreference;
}

export interface SystemSettings {
  general: GeneralSettings;
  business: BusinessInfoSettings;
  regional: RegionalSettings;
  notifications: NotificationPreferences;
  customer_onboarding: CustomerOnboardingSettings;
  subscriptions: SubscriptionSettings;
  payments: PaymentSettings;
  support: SupportSettings;
  updatedAt: string; // YYYY-MM-DD HH:mm
}

export type ExportDatasetType =
  | "customers"
  | "properties"
  | "tenants"
  | "subscriptions"
  | "payments"
  | "activity_logs";

export type ExportStatus = "generated" | "failed";

export interface ExportHistoryRecord {
  id: string;
  datasetType: ExportDatasetType;
  label: string;
  filename: string;
  rowCount: number;
  status: ExportStatus;
  exportedAt: string; // YYYY-MM-DD HH:mm
  exportedBy: string;
}

export interface SettingsSectionMeta {
  key: SettingsSectionKey;
  label: string;
  shortLabel: string;
  description: string;
  group: "platform" | "operations" | "data_system";
}

export type SettingsValidationErrors = Record<string, string>;
