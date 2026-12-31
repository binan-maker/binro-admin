"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Shield,
  ShieldAlert,
  UserCheck,
  UserMinus,
  Users,
} from "lucide-react";
import type { AdminAccessStatus } from "@/types";
import { useCustomers } from "@/components/customers";
import {
  Breadcrumbs,
  Button,
  ConfirmDialog,
  EmptyState,
  PageContainer,
  Select,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  ADMIN_STATUS_LABELS,
  ADMIN_STATUS_VARIANTS,
  PERMISSION_ACTION_LABELS,
  PERMISSION_MODULES,
  formatShortDate,
  formatTicketDateTime,
  summarizeRolePermissions,
} from "@/lib";
import { EntityActivitySection } from "@/components/activity";
import { AdminUserFormModal } from "./AdminUserFormModal";

export function AdminUserDetailView() {
  const params = useParams<{ id: string }>();
  const userId = params?.id ?? "";

  const {
    getAdminUserById,
    getAdminRoleById,
    getActivityLogsByAdminUserId,
    adminRoles,
    activeAdminId,
    canDo,
    assignAdminUserRole,
    changeAdminUserStatus,
  } = useCustomers();

  const user = getAdminUserById(userId);
  const role = user ? getAdminRoleById(user.roleId) : undefined;
  const userAuditLogs = user ? getActivityLogsByAdminUserId(user.id) : [];
  const actionsPerformed = userAuditLogs.filter(
    (entry) => entry.actorAdminId === user?.id,
  );
  const mostRecentAction = [...actionsPerformed].sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp),
  )[0];
  const activeRoles = adminRoles.filter((r) => !r.isArchived);

  const canEdit = canDo("admin-users", "edit");
  const canAssign = canDo("admin-users", "assign");
  const canToggleStatus = canDo("admin-users", "suspend_activate");

  const [editOpen, setEditOpen] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [confirmStatus, setConfirmStatus] = useState<AdminAccessStatus | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return (
      <PageContainer className="bg-background">
        <EmptyState
          icon={Users}
          title="Admin user not found"
          description={`No admin user record exists with ID "${userId}".`}
          action={
            <Link
              href="/admin-users"
              className="inline-flex h-9 items-center rounded-lg bg-brand px-4 text-sm font-medium text-brand-foreground hover:bg-brand-hover"
            >
              Back to Admin Users
            </Link>
          }
        />
      </PageContainer>
    );
  }

  const effectiveRoleSelection = selectedRoleId ?? user.roleId;

  const handleRoleUpdate = () => {
    setError(null);
    const res = assignAdminUserRole(user.id, effectiveRoleSelection);
    if (!res.ok) {
      setError(res.error ?? "Unable to change role.");
      return;
    }
    setSelectedRoleId(null);
  };

  const handleStatusChange = (nextStatus: AdminAccessStatus) => {
    setError(null);
    const res = changeAdminUserStatus(user.id, nextStatus);
    if (!res.ok) setError(res.error ?? "Status change failed.");
  };

  return (
    <PageContainer className="space-y-6 bg-background">
      <div className="space-y-3">
        <Breadcrumbs
          items={[
            { label: "Administration" },
            { label: "Admin Users & Roles", href: "/admin-users" },
            { label: user.name },
          ]}
        />

        <Link
          href="/admin-users"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Admin Users
        </Link>
      </div>

      {/* Header Card */}
      <SurfaceCard className="bg-surface">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-subtle text-base font-semibold text-brand">
              {user.initials}
            </span>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold text-foreground">
                  {user.name}
                </h1>
                <StatusTag variant={ADMIN_STATUS_VARIANTS[user.status]}>
                  {ADMIN_STATUS_LABELS[user.status]}
                </StatusTag>
                {user.id === activeAdminId ? (
                  <StatusTag variant="brand">Active Preview</StatusTag>
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-subtle-foreground">
                <span className="font-mono">{user.id}</span>
                <span>•</span>
                <span>Role: {role?.name ?? "Unassigned"}</span>
                <span>•</span>
                <span>Created {formatShortDate(user.createdAt)}</span>
                <span>•</span>
                <span>
                  Last Active:{" "}
                  {user.lastActiveAt
                    ? formatTicketDateTime(user.lastActiveAt)
                    : "Never"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canEdit ? (
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Profile
              </Button>
            ) : null}
            {canToggleStatus ? (
              user.status === "active" ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmStatus("inactive")}
                  >
                    <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                    Deactivate
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setConfirmStatus("suspended")}
                  >
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    Suspend
                  </Button>
                </>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleStatusChange("active")}
                >
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Activate Account
                </Button>
              )
            ) : null}
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-error-border bg-error-subtle px-3.5 py-2.5 text-xs font-medium text-error"
          >
            {error}
          </div>
        ) : null}
      </SurfaceCard>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Notes & Recent Activity */}
        <div className="space-y-6 lg:col-span-2">
          <SurfaceCard className="bg-surface">
            <h2 className="text-sm font-semibold text-foreground">
              Internal Notes
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {user.internalNotes || "No internal notes recorded for this admin user."}
            </p>
          </SurfaceCard>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SurfaceCard className="bg-surface p-4">
              <p className="text-xs font-medium text-muted-foreground">
                Total Actions Performed
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                {actionsPerformed.length}
              </p>
            </SurfaceCard>
            <SurfaceCard className="bg-surface p-4">
              <p className="text-xs font-medium text-muted-foreground">
                Most Recent Action
              </p>
              <p className="mt-2 text-sm font-semibold text-foreground">
                {mostRecentAction ? mostRecentAction.action : "No actions yet"}
              </p>
              {mostRecentAction ? (
                <p className="mt-0.5 font-mono text-[11px] text-subtle-foreground tabular-nums">
                  {formatTicketDateTime(mostRecentAction.timestamp)}
                </p>
              ) : null}
            </SurfaceCard>
          </div>

          <EntityActivitySection
            title="Activity History"
            subtitle="Unified audit events performed by or targeting this team member (demo records)."
            logs={userAuditLogs}
            viewAllHref={`/activity-logs?admin=${encodeURIComponent(user.id)}`}
            emptyTitle="No activity recorded for this admin"
            emptyDescription="Actions performed by or involving this team member will appear here automatically."
          />
        </div>

        {/* Right: Role Assignment & Effective Permissions */}
        <div className="space-y-6">
          <SurfaceCard className="space-y-4 bg-surface">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-brand" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-foreground">
                Assigned Role
              </h2>
            </div>

            {role ? (
              <div className="space-y-1.5 rounded-lg border border-border bg-surface-muted/50 p-3">
                <p className="text-sm font-semibold text-foreground">{role.name}</p>
                <p className="text-xs text-muted-foreground">{role.description}</p>
                <p className="pt-1 font-mono text-[11px] text-brand">
                  {summarizeRolePermissions(role)}
                </p>
              </div>
            ) : null}

            {canAssign ? (
              <div className="space-y-2.5">
                <Select
                  label="Change Assigned Role"
                  value={effectiveRoleSelection}
                  options={activeRoles.map((r) => ({
                    value: r.id,
                    label: r.name,
                  }))}
                  onChange={(e) => setSelectedRoleId(e.target.value)}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={effectiveRoleSelection === user.roleId}
                  onClick={handleRoleUpdate}
                >
                  Apply Role Change
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Your active role cannot reassign admin roles.
              </p>
            )}
          </SurfaceCard>

          <SurfaceCard className="space-y-3 bg-surface">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Effective Permissions
              </h2>
              <Link
                href="/admin-users?tab=roles"
                className="text-xs font-medium text-brand hover:underline"
              >
                Manage Matrix
              </Link>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Inherited strictly from the assigned role. Denied by default when unlisted.
            </p>
            <ul className="space-y-2">
              {PERMISSION_MODULES.map((mod) => {
                const granted =
                  user.status === "active"
                    ? (role?.permissions[mod.key] ?? [])
                    : [];
                if (granted.length === 0) return null;
                return (
                  <li
                    key={mod.key}
                    className="rounded-lg border border-border px-3 py-2 text-xs"
                  >
                    <p className="font-medium text-foreground">{mod.label}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {granted.map((a) => PERMISSION_ACTION_LABELS[a]).join(", ")}
                    </p>
                  </li>
                );
              })}
              {user.status !== "active" ? (
                <li className="rounded-lg border border-warning-border bg-warning-subtle px-3 py-2 text-xs text-warning">
                  No effective permissions while account status is{" "}
                  <span className="font-semibold">
                    {ADMIN_STATUS_LABELS[user.status]}
                  </span>
                  .
                </li>
              ) : null}
            </ul>
          </SurfaceCard>
        </div>
      </div>

      <AdminUserFormModal
        open={editOpen}
        editingUser={user}
        onClose={() => setEditOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(confirmStatus)}
        title={
          confirmStatus === "suspended"
            ? `Suspend ${user.name}?`
            : `Deactivate ${user.name}?`
        }
        description="The user's profile and activity history are strictly preserved and never deleted. Access is paused in the frontend demo until reactivated."
        confirmLabel={
          confirmStatus === "suspended" ? "Suspend Account" : "Deactivate Account"
        }
        confirmVariant={confirmStatus === "suspended" ? "danger" : "primary"}
        onClose={() => setConfirmStatus(null)}
        onConfirm={() => {
          if (!confirmStatus) return;
          handleStatusChange(confirmStatus);
          setConfirmStatus(null);
        }}
      />
    </PageContainer>
  );
}
