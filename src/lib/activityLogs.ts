import type { StatusTagVariant } from "@/components/ui";
import type {
  ActivityActionType,
  ActivityCategory,
  ActivityLogFilters,
  ActivityLogRecord,
  ActivityLogSummary,
  ActivityModuleKey,
  ActivitySeverity,
  ActivitySortField,
  SortDirection,
} from "@/types";
import { downloadCsvFile } from "./tenants";

export const ACTIVITY_CATEGORY_LABELS: Record<ActivityCategory, string> = {
  customer_management: "Customer Management",
  property_management: "Property Management",
  rooms_beds: "Rooms & Beds",
  tenant_management: "Tenant Management",
  onboarding: "Setup",
  subscriptions: "Subscriptions",
  payments_revenue: "Payments & Revenue",
  support_tickets: "Support Tickets",
  admin_users_roles: "Access",
  security_settings: "Security & Settings",
};

export const ACTIVITY_MODULE_LABELS: Record<ActivityModuleKey, string> = {
  customers: "Customers",
  properties: "Properties",
  "rooms-beds": "Rooms & Beds",
  tenants: "Tenants",
  onboarding: "Setup",
  subscriptions: "Subscriptions",
  payments: "Payments & Revenue",
  support: "Support Tickets",
  "admin-users": "Access",
  "activity-logs": "Activity Logs",
  settings: "Settings",
};

export const ACTIVITY_ACTION_TYPE_LABELS: Record<ActivityActionType, string> = {
  create: "Create",
  update: "Update",
  status_change: "Status Change",
  assignment: "Assignment",
  verification: "Verification",
  financial: "Financial",
  import: "Bulk Import",
  permission_change: "Permission Change",
  access_denied: "Access Denied",
};

export const ACTIVITY_ACTION_TYPE_VARIANTS: Record<
  ActivityActionType,
  StatusTagVariant
> = {
  create: "brand",
  update: "neutral",
  status_change: "neutral",
  assignment: "brand",
  verification: "success",
  financial: "warning",
  import: "brand",
  permission_change: "warning",
  access_denied: "error",
};

export const ACTIVITY_SEVERITY_LABELS: Record<ActivitySeverity, string> = {
  normal: "Standard Update",
  financial: "Financial Action",
  security: "Security & Permissions",
};

export const ACTIVITY_CATEGORY_OPTIONS = [
  { value: "", label: "All Categories" },
  ...(Object.keys(ACTIVITY_CATEGORY_LABELS) as ActivityCategory[])
    .filter((key) => key !== "admin_users_roles" && key !== "onboarding")
    .map((key) => ({
      value: key,
      label: ACTIVITY_CATEGORY_LABELS[key],
    })),
];

export const ACTIVITY_MODULE_OPTIONS = [
  { value: "", label: "All Modules" },
  ...(Object.keys(ACTIVITY_MODULE_LABELS) as ActivityModuleKey[])
    .filter((key) => key !== "admin-users" && key !== "onboarding")
    .map((key) => ({
      value: key,
      label: ACTIVITY_MODULE_LABELS[key],
    })),
];

export const ACTIVITY_ACTION_TYPE_OPTIONS = [
  { value: "", label: "All Action Types" },
  ...(Object.keys(ACTIVITY_ACTION_TYPE_LABELS) as ActivityActionType[]).map(
    (key) => ({
      value: key,
      label: ACTIVITY_ACTION_TYPE_LABELS[key],
    }),
  ),
];

export const EMPTY_ACTIVITY_FILTERS: ActivityLogFilters = {
  search: "",
  module: "",
  category: "",
  actionType: "",
  actorAdminId: "",
  dateFrom: "",
  dateTo: "",
  customerId: "",
  propertyId: "",
  subscriptionId: "",
  paymentId: "",
  ticketId: "",
};

/**
 * Returns the safest navigable route for a related record, or null if no detail
 * route exists (e.g., floor/bed/settings).
 */
export function getActivityEntityHref(entry: ActivityLogRecord): string | null {
  switch (entry.entityType) {
    case "customer":
      return `/customers/${entry.entityId}`;
    case "property":
      return `/properties/${entry.entityId}`;
    case "room":
      return `/rooms-beds/${entry.entityId}`;
    case "tenant":
      return `/tenants/${entry.entityId}`;
    case "onboarding":
      return null;
    case "subscription":
      return `/subscriptions/${entry.entityId}`;
    case "payment":
      return `/payments/${entry.entityId}`;
    case "refund":
      return entry.paymentId ? `/payments/${entry.paymentId}` : "/payments";
    case "support_ticket":
      return `/support/${entry.entityId}`;
    case "admin_user":
    case "admin_role":
      return null;
    case "import_job":
      return "/tenants/import";
    case "settings":
      return "/settings";
    default:
      return null;
  }
}

export function computeActivitySummary(
  logs: readonly ActivityLogRecord[],
  todayIso: string,
): ActivityLogSummary {
  let activitiesToday = 0;
  let adminActions = 0;
  let customerRelatedActions = 0;
  let financialActions = 0;
  let securityPermissionChanges = 0;

  for (const entry of logs) {
    if (entry.timestamp.slice(0, 10) === todayIso) {
      activitiesToday += 1;
    }
    if (entry.category === "admin_users_roles") {
      adminActions += 1;
    }
    if (
      Boolean(entry.customerId) ||
      entry.category === "customer_management"
    ) {
      customerRelatedActions += 1;
    }
    if (
      entry.severity === "financial" ||
      entry.category === "payments_revenue" ||
      entry.actionType === "financial"
    ) {
      financialActions += 1;
    }
    if (
      entry.severity === "security" ||
      entry.category === "security_settings" ||
      entry.actionType === "permission_change" ||
      entry.actionType === "access_denied"
    ) {
      securityPermissionChanges += 1;
    }
  }

  return {
    totalActivities: logs.length,
    activitiesToday,
    adminActions,
    customerRelatedActions,
    financialActions,
    securityPermissionChanges,
  };
}

export function filterActivityLogs(
  logs: readonly ActivityLogRecord[],
  filters: ActivityLogFilters,
): ActivityLogRecord[] {
  const q = filters.search.trim().toLowerCase();

  return logs.filter((entry) => {
    if (filters.module && entry.module !== filters.module) return false;
    if (filters.category && entry.category !== filters.category) return false;
    if (filters.actionType && entry.actionType !== filters.actionType) return false;
    if (filters.actorAdminId && entry.actorAdminId !== filters.actorAdminId) {
      return false;
    }
    if (filters.customerId && entry.customerId !== filters.customerId) {
      return false;
    }
    if (filters.propertyId && entry.propertyId !== filters.propertyId) {
      return false;
    }
    if (
      filters.subscriptionId &&
      entry.subscriptionId !== filters.subscriptionId
    ) {
      return false;
    }
    if (filters.paymentId && entry.paymentId !== filters.paymentId) {
      return false;
    }
    if (filters.ticketId && entry.ticketId !== filters.ticketId) {
      return false;
    }

    const entryDate = entry.timestamp.slice(0, 10);
    if (filters.dateFrom && entryDate < filters.dateFrom) return false;
    if (filters.dateTo && entryDate > filters.dateTo) return false;

    if (q) {
      const hay = [
        entry.id,
        entry.action,
        entry.description,
        entry.actorName,
        entry.actorRoleName ?? "",
        entry.entityLabel,
        entry.entityId,
        ACTIVITY_MODULE_LABELS[entry.module],
        ACTIVITY_CATEGORY_LABELS[entry.category],
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

export function sortActivityLogs(
  logs: readonly ActivityLogRecord[],
  sortField: ActivitySortField,
  sortDirection: SortDirection,
): ActivityLogRecord[] {
  const dir = sortDirection === "asc" ? 1 : -1;
  return [...logs].sort((a, b) => {
    let cmp = 0;
    switch (sortField) {
      case "id":
        cmp = a.id.localeCompare(b.id, undefined, { numeric: true });
        break;
      case "action":
        cmp = a.action.localeCompare(b.action);
        break;
      case "actorName":
        cmp = a.actorName.localeCompare(b.actorName);
        break;
      case "module":
        cmp = ACTIVITY_MODULE_LABELS[a.module].localeCompare(
          ACTIVITY_MODULE_LABELS[b.module],
        );
        break;
      case "entityLabel":
        cmp = a.entityLabel.localeCompare(b.entityLabel);
        break;
      case "actionType":
        cmp = ACTIVITY_ACTION_TYPE_LABELS[a.actionType].localeCompare(
          ACTIVITY_ACTION_TYPE_LABELS[b.actionType],
        );
        break;
      case "timestamp":
      default:
        cmp = a.timestamp.localeCompare(b.timestamp);
        if (cmp === 0) {
          cmp = a.id.localeCompare(b.id, undefined, { numeric: true });
        }
        break;
    }
    return cmp * dir;
  });
}

function escapeCsvCell(value: string): string {
  const clean = value.replace(/\r?\n/g, " ");
  if (/[",]/.test(clean)) {
    return `"${clean.replace(/"/g, '""')}"`;
  }
  return clean;
}

/**
 * Generates CSV containing strictly the required audit export columns.
 * Excludes internal metadata and never exposes confidential fields.
 */
export function buildActivityLogsCsv(logs: readonly ActivityLogRecord[]): string {
  const headers = [
    "Activity ID",
    "Action",
    "Description",
    "Performed By",
    "Module",
    "Related Record",
    "Date & Time",
    "Action Type",
  ];

  const rows = logs.map((entry) => [
    entry.id,
    entry.action,
    entry.description,
    entry.actorName,
    ACTIVITY_MODULE_LABELS[entry.module],
    `${entry.entityLabel} (${entry.entityId})`,
    entry.timestamp,
    ACTIVITY_ACTION_TYPE_LABELS[entry.actionType],
  ]);

  return [headers, ...rows]
    .map((line) => line.map(escapeCsvCell).join(","))
    .join("\n");
}

export function exportActivityLogsCsv(
  logs: readonly ActivityLogRecord[],
  filename = "binro-admin-activity-logs.csv",
): void {
  const rows: Record<string, string | number>[] = logs.map((entry) => ({
    "Activity ID": entry.id,
    Action: entry.action,
    Description: entry.description,
    "Performed By": entry.actorName,
    Module: ACTIVITY_MODULE_LABELS[entry.module],
    "Related Record": `${entry.entityLabel} (${entry.entityId})`,
    "Date & Time": entry.timestamp,
    "Action Type": ACTIVITY_ACTION_TYPE_LABELS[entry.actionType],
  }));
  downloadCsvFile(filename, rows);
}

/**
 * Summarizes strictly factual changed field values without inventing data.
 */
export function summarizeFieldDiff(
  pairs: readonly { label: string; before: string; after: string }[],
): { previousValue: string | null; newValue: string | null; changedLabels: string[] } {
  const changed = pairs.filter((p) => p.before !== p.after);
  if (changed.length === 0) {
    return { previousValue: null, newValue: null, changedLabels: [] };
  }
  const limited = changed.slice(0, 3);
  return {
    previousValue: limited.map((p) => `${p.label}: ${p.before || "—"}`).join("; "),
    newValue: limited.map((p) => `${p.label}: ${p.after || "—"}`).join("; "),
    changedLabels: changed.map((p) => p.label),
  };
}
