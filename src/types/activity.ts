export type ActivityCategory =
  | "customer_management"
  | "property_management"
  | "rooms_beds"
  | "tenant_management"
  | "onboarding"
  | "subscriptions"
  | "payments_revenue"
  | "support_tickets"
  | "admin_users_roles"
  | "security_settings";

export type ActivityModuleKey =
  | "customers"
  | "properties"
  | "rooms-beds"
  | "tenants"
  | "onboarding"
  | "subscriptions"
  | "payments"
  | "support"
  | "admin-users"
  | "activity-logs"
  | "settings";

export type ActivityActionType =
  | "create"
  | "update"
  | "status_change"
  | "assignment"
  | "verification"
  | "financial"
  | "import"
  | "permission_change"
  | "access_denied";

export type ActivitySeverity = "normal" | "financial" | "security";

export type ActivityEntityType =
  | "customer"
  | "property"
  | "floor"
  | "room"
  | "bed"
  | "tenant"
  | "import_job"
  | "onboarding"
  | "subscription"
  | "payment"
  | "refund"
  | "support_ticket"
  | "admin_user"
  | "admin_role"
  | "settings"
  | "access_control";

export interface ActivityLogRecord {
  id: string;
  action: string;
  description: string;
  actorAdminId: string;
  actorName: string;
  actorRoleName: string | null;
  module: ActivityModuleKey;
  category: ActivityCategory;
  actionType: ActivityActionType;
  severity: ActivitySeverity;
  entityType: ActivityEntityType;
  entityId: string;
  entityLabel: string;
  /** Cross-entity correlation IDs used for scoped detail-page views (no duplicate records). */
  customerId?: string | null;
  propertyId?: string | null;
  subscriptionId?: string | null;
  paymentId?: string | null;
  ticketId?: string | null;
  /** Present only when actual previous/new values are available. */
  previousValue?: string | null;
  newValue?: string | null;
  /** Non-sensitive contextual details only. Never store secrets or credentials. */
  metadata?: Record<string, string | number | boolean | null>;
  /** Consistent timestamp format: YYYY-MM-DD HH:mm */
  timestamp: string;
  /** Marks entries as frontend demonstration logs (not tamper-proof production audits). */
  isDemo: true;
}

export interface RecordActivityInput {
  action: string;
  description: string;
  module: ActivityModuleKey;
  category: ActivityCategory;
  actionType: ActivityActionType;
  severity?: ActivitySeverity;
  entityType: ActivityEntityType;
  entityId: string;
  entityLabel: string;
  customerId?: string | null;
  propertyId?: string | null;
  subscriptionId?: string | null;
  paymentId?: string | null;
  ticketId?: string | null;
  previousValue?: string | null;
  newValue?: string | null;
  metadata?: Record<string, string | number | boolean | null>;
  /** Optional override used only when recording for a specific admin context. */
  actorAdminId?: string;
  actorName?: string;
  actorRoleName?: string | null;
  timestamp?: string;
}

export interface ActivityLogFilters {
  search: string;
  module: "" | ActivityModuleKey;
  category: "" | ActivityCategory;
  actionType: "" | ActivityActionType;
  actorAdminId: string;
  dateFrom: string;
  dateTo: string;
  customerId: string;
  propertyId: string;
  subscriptionId: string;
  paymentId: string;
  ticketId: string;
}

export type ActivitySortField =
  | "id"
  | "action"
  | "actorName"
  | "module"
  | "entityLabel"
  | "timestamp"
  | "actionType";

export interface ActivityLogSummary {
  totalActivities: number;
  activitiesToday: number;
  adminActions: number;
  customerRelatedActions: number;
  financialActions: number;
  securityPermissionChanges: number;
}
