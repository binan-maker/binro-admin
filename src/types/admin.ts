export type AdminAccessStatus =
  | "active"
  | "inactive"
  | "invitation_pending"
  | "suspended";

export type PermissionModuleKey =
  | "overview"
  | "customers"
  | "properties"
  | "rooms-beds"
  | "tenants"
  | "onboarding"
  | "subscriptions"
  | "payments"
  | "support"
  | "analytics"
  | "admin-users"
  | "activity-logs"
  | "settings";

export type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "assign"
  | "verify"
  | "refund"
  | "suspend_activate"
  | "export"
  | "manage_permissions";

export type ModulePermissionsMap = Partial<
  Record<PermissionModuleKey, readonly PermissionAction[]>
>;

export interface PermissionModuleDefinition {
  key: PermissionModuleKey;
  label: string;
  routePrefix: string;
  applicableActions: readonly PermissionAction[];
  description: string;
}

export interface AdminRoleRecord {
  id: string;
  name: string;
  description: string;
  permissions: ModulePermissionsMap;
  isSystemProtected: boolean;
  isArchived: boolean;
  createdAt: string; // YYYY-MM-DD
  updatedAt: string; // YYYY-MM-DD
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  initials: string;
  roleId: string;
  status: AdminAccessStatus;
  internalNotes: string;
  lastActiveAt: string | null; // YYYY-MM-DD HH:mm
  createdAt: string; // YYYY-MM-DD
  updatedAt: string; // YYYY-MM-DD
}

export type AdminActivityCategory =
  | "user_created"
  | "user_updated"
  | "role_assigned"
  | "role_changed"
  | "permissions_updated"
  | "account_activated"
  | "account_deactivated"
  | "account_suspended"
  | "role_created"
  | "role_edited"
  | "role_duplicated"
  | "role_archived";

export interface AdminActivityEntry {
  id: string;
  category: AdminActivityCategory;
  description: string;
  actorAdminId: string;
  actorName: string;
  actorRoleName: string;
  targetType: "user" | "role";
  targetId: string;
  targetLabel: string;
  timestamp: string; // YYYY-MM-DD HH:mm
}

export interface AdminUserFormInput {
  name: string;
  email: string;
  roleId: string;
  status: AdminAccessStatus;
  internalNotes: string;
}

export interface AdminRoleFormInput {
  name: string;
  description: string;
  permissions?: ModulePermissionsMap;
}

export interface AdminUsersSummary {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  pendingInvitations: number;
  suspendedUsers: number;
  totalRoles: number; // active (non-archived) roles
}

export type AdminUserSortField =
  | "id"
  | "name"
  | "email"
  | "role"
  | "status"
  | "lastActiveAt"
  | "createdAt";
