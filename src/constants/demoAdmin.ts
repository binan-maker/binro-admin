import type {
  AdminActivityEntry,
  AdminRoleRecord,
  AdminUserRecord,
  ModulePermissionsMap,
} from "@/types";

/**
 * Single-owner administrative permission structure.
 * Keeps existing permission checks working without multi-admin accounts or
 * role-management UI. Authentication (email + password) will be added later.
 */

const OWNER_PERMISSIONS: ModulePermissionsMap = {
  overview: ["view", "export"],
  customers: ["view", "create", "edit", "suspend_activate", "export"],
  properties: ["view", "create", "edit", "suspend_activate", "export"],
  "rooms-beds": ["view", "create", "edit", "suspend_activate"],
  tenants: ["view", "create", "edit", "assign", "export"],
  subscriptions: ["view", "create", "edit", "suspend_activate", "export"],
  payments: ["view", "create", "verify", "refund", "export"],
  support: ["view", "create", "edit", "assign"],
  analytics: ["view", "export"],
  "activity-logs": ["view", "export"],
  settings: ["view", "edit", "manage_permissions"],
};

export const INITIAL_DEMO_ADMIN_ROLES: readonly AdminRoleRecord[] = [
  {
    id: "ROLE-1",
    name: "Owner",
    description: "Full administrative access to BinRo Admin.",
    permissions: OWNER_PERMISSIONS,
    isSystemProtected: true,
    isArchived: false,
    createdAt: "2025-10-01",
    updatedAt: "2025-10-01",
  },
];

export const INITIAL_DEMO_ADMIN_USERS: readonly AdminUserRecord[] = [
  {
    id: "ADM-1",
    name: "Owner",
    email: "owner@binro.in",
    initials: "BO",
    roleId: "ROLE-1",
    status: "active",
    internalNotes: "",
    lastActiveAt: "2026-12-31 09:15",
    createdAt: "2025-10-01",
    updatedAt: "2026-12-31",
  },
];

export const INITIAL_DEMO_ADMIN_ACTIVITIES: readonly AdminActivityEntry[] = [];
