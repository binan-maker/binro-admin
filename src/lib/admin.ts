import type { StatusTagVariant } from "@/components/ui";
import type {
  AdminAccessStatus,
  AdminActivityCategory,
  AdminRoleRecord,
  AdminUserRecord,
  AdminUsersSummary,
  ModulePermissionsMap,
  PermissionAction,
  PermissionModuleDefinition,
  PermissionModuleKey,
} from "@/types";

export const PERMISSION_ACTION_LABELS: Record<PermissionAction, string> = {
  view: "View",
  create: "Create",
  edit: "Edit",
  assign: "Assign",
  verify: "Verify",
  refund: "Refund",
  suspend_activate: "Suspend / Activate",
  export: "Export",
  manage_permissions: "Manage Permissions",
};

export const ALL_PERMISSION_ACTIONS: readonly PermissionAction[] = [
  "view",
  "create",
  "edit",
  "assign",
  "verify",
  "refund",
  "suspend_activate",
  "export",
  "manage_permissions",
] as const;

export const PERMISSION_MODULES: readonly PermissionModuleDefinition[] = [
  {
    key: "overview",
    label: "Overview",
    routePrefix: "/",
    applicableActions: ["view", "export"],
    description: "Executive KPI dashboard and platform summary.",
  },
  {
    key: "customers",
    label: "Customers",
    routePrefix: "/customers",
    applicableActions: ["view", "create", "edit", "suspend_activate", "export"],
    description: "PG owner accounts, profiles, and status.",
  },
  {
    key: "properties",
    label: "Properties",
    routePrefix: "/properties",
    applicableActions: ["view", "create", "edit", "suspend_activate", "export"],
    description: "Registered PG buildings and capacities.",
  },
  {
    key: "rooms-beds",
    label: "Rooms & Beds",
    routePrefix: "/rooms-beds",
    applicableActions: ["view", "create", "edit", "suspend_activate"],
    description: "Floors, rooms, and bed inventory.",
  },
  {
    key: "tenants",
    label: "Tenants",
    routePrefix: "/tenants",
    applicableActions: ["view", "create", "edit", "assign", "export"],
    description: "Tenant records, transfers, and bulk imports.",
  },
  {
    key: "onboarding",
    label: "Onboarding",
    routePrefix: "/onboarding",
    applicableActions: ["view", "create", "edit", "assign", "verify"],
    description: "Guided PG owner onboarding workflow.",
  },
  {
    key: "subscriptions",
    label: "Subscriptions",
    routePrefix: "/subscriptions",
    applicableActions: ["view", "create", "edit", "suspend_activate", "export"],
    description: "BinRo software plans and lifecycle states.",
  },
  {
    key: "payments",
    label: "Payments & Revenue",
    routePrefix: "/payments",
    applicableActions: ["view", "create", "verify", "refund", "export"],
    description: "Subscription payment verification and refunds.",
  },
  {
    key: "support",
    label: "Support Tickets",
    routePrefix: "/support",
    applicableActions: ["view", "create", "edit", "assign"],
    description: "Customer support queue and ticket responses.",
  },
  {
    key: "analytics",
    label: "Reports & Analytics",
    routePrefix: "/analytics",
    applicableActions: ["view", "export"],
    description: "Operational, revenue, and support reporting.",
  },
  {
    key: "admin-users",
    label: "Admin Users & Roles",
    routePrefix: "/admin-users",
    applicableActions: [
      "view",
      "create",
      "edit",
      "assign",
      "suspend_activate",
      "manage_permissions",
    ],
    description: "Internal admin team, roles, and permission matrix.",
  },
  {
    key: "activity-logs",
    label: "Activity Logs",
    routePrefix: "/activity-logs",
    applicableActions: ["view", "export"],
    description: "Admin activity history (demo records).",
  },
  {
    key: "settings",
    label: "Settings",
    routePrefix: "/settings",
    applicableActions: ["view", "edit", "manage_permissions"],
    description: "Platform configuration and preferences.",
  },
] as const;

export const ADMIN_STATUS_LABELS: Record<AdminAccessStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  invitation_pending: "Invitation Pending",
  suspended: "Suspended",
};

export const ADMIN_STATUS_VARIANTS: Record<AdminAccessStatus, StatusTagVariant> = {
  active: "success",
  inactive: "neutral",
  invitation_pending: "warning",
  suspended: "error",
};

export const ADMIN_STATUS_OPTIONS = (
  Object.keys(ADMIN_STATUS_LABELS) as AdminAccessStatus[]
).map((value) => ({
  value,
  label: ADMIN_STATUS_LABELS[value],
}));

export const ADMIN_ACTIVITY_LABELS: Record<AdminActivityCategory, string> = {
  user_created: "Admin User Created",
  user_updated: "Admin Info Updated",
  role_assigned: "Role Assigned",
  role_changed: "Role Changed",
  permissions_updated: "Permissions Updated",
  account_activated: "Account Activated",
  account_deactivated: "Account Deactivated",
  account_suspended: "Account Suspended",
  role_created: "Role Created",
  role_edited: "Role Edited",
  role_duplicated: "Role Duplicated",
  role_archived: "Role Archived",
};

export const ADMIN_ACTIVITY_VARIANTS: Record<
  AdminActivityCategory,
  StatusTagVariant
> = {
  user_created: "brand",
  user_updated: "neutral",
  role_assigned: "brand",
  role_changed: "warning",
  permissions_updated: "warning",
  account_activated: "success",
  account_deactivated: "neutral",
  account_suspended: "error",
  role_created: "brand",
  role_edited: "neutral",
  role_duplicated: "brand",
  role_archived: "error",
};

export function generateInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getModuleKeyForPath(pathname: string): PermissionModuleKey | null {
  if (!pathname || pathname === "/") return "overview";
  const sorted = [...PERMISSION_MODULES]
    .filter((m) => m.routePrefix !== "/")
    .sort((a, b) => b.routePrefix.length - a.routePrefix.length);
  for (const mod of sorted) {
    if (pathname === mod.routePrefix || pathname.startsWith(`${mod.routePrefix}/`)) {
      return mod.key;
    }
  }
  return null;
}

export function roleHasPermission(
  role: AdminRoleRecord | undefined | null,
  moduleKey: PermissionModuleKey,
  action: PermissionAction,
): boolean {
  if (!role || role.isArchived) return false;
  const actions = role.permissions[moduleKey];
  if (!actions || actions.length === 0) return false;
  return actions.includes(action);
}

/**
 * Frontend demo permission evaluator.
 * Unavailable permissions are strictly denied by default.
 * NOTE: Client-side checks do NOT provide production security. Real
 * authorization must be enforced server-side and via Supabase RLS.
 */
export function adminHasPermission(
  admin: AdminUserRecord | undefined | null,
  role: AdminRoleRecord | undefined | null,
  moduleKey: PermissionModuleKey,
  action: PermissionAction,
): boolean {
  if (!admin || admin.status !== "active") return false;
  return roleHasPermission(role, moduleKey, action);
}

export function countGrantedPermissions(permissions: ModulePermissionsMap): {
  modulesWithAccess: number;
  grantedActions: number;
  totalApplicableActions: number;
} {
  let modulesWithAccess = 0;
  let grantedActions = 0;
  let totalApplicableActions = 0;

  for (const mod of PERMISSION_MODULES) {
    totalApplicableActions += mod.applicableActions.length;
    const granted = (permissions[mod.key] ?? []).filter((a) =>
      mod.applicableActions.includes(a),
    );
    if (granted.length > 0) {
      modulesWithAccess += 1;
      grantedActions += granted.length;
    }
  }

  return { modulesWithAccess, grantedActions, totalApplicableActions };
}

export function summarizeRolePermissions(role: AdminRoleRecord): string {
  const { modulesWithAccess, grantedActions, totalApplicableActions } =
    countGrantedPermissions(role.permissions);

  if (grantedActions === 0) return "No access granted";
  if (grantedActions === totalApplicableActions) {
    return `Full access (${modulesWithAccess}/${PERMISSION_MODULES.length} modules)`;
  }

  const allGrantedActionSet = new Set<PermissionAction>();
  for (const mod of PERMISSION_MODULES) {
    for (const act of role.permissions[mod.key] ?? []) {
      allGrantedActionSet.add(act);
    }
  }

  if (allGrantedActionSet.size === 1 && allGrantedActionSet.has("view")) {
    return `Read-only · ${modulesWithAccess} module${modulesWithAccess === 1 ? "" : "s"}`;
  }

  return `${modulesWithAccess}/${PERMISSION_MODULES.length} modules · ${grantedActions} permissions`;
}

export function clonePermissionsMap(
  permissions: ModulePermissionsMap,
): ModulePermissionsMap {
  const copy: ModulePermissionsMap = {};
  for (const mod of PERMISSION_MODULES) {
    const actions = permissions[mod.key];
    if (actions && actions.length > 0) {
      copy[mod.key] = [...actions];
    }
  }
  return copy;
}

export function arePermissionsEqual(
  a: ModulePermissionsMap,
  b: ModulePermissionsMap,
): boolean {
  for (const mod of PERMISSION_MODULES) {
    const left = [...(a[mod.key] ?? [])].sort().join(",");
    const right = [...(b[mod.key] ?? [])].sort().join(",");
    if (left !== right) return false;
  }
  return true;
}

export function buildAllApplicablePermissions(): ModulePermissionsMap {
  const out: ModulePermissionsMap = {};
  for (const mod of PERMISSION_MODULES) {
    out[mod.key] = [...mod.applicableActions];
  }
  return out;
}

export function computeAdminUsersSummary(
  users: readonly AdminUserRecord[],
  roles: readonly AdminRoleRecord[],
): AdminUsersSummary {
  return {
    totalUsers: users.length,
    activeUsers: users.filter((u) => u.status === "active").length,
    inactiveUsers: users.filter((u) => u.status === "inactive").length,
    pendingInvitations: users.filter((u) => u.status === "invitation_pending")
      .length,
    suspendedUsers: users.filter((u) => u.status === "suspended").length,
    totalRoles: roles.filter((r) => !r.isArchived).length,
  };
}
