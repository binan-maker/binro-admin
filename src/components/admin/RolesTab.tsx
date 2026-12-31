"use client";

import { useState } from "react";
import { Archive, Copy, Pencil, Plus, Shield } from "lucide-react";
import type { AdminRoleRecord } from "@/types";
import { useCustomers } from "@/components/customers";
import { Button, ConfirmDialog, StatusTag, SurfaceCard } from "@/components/ui";
import { formatShortDate, summarizeRolePermissions } from "@/lib";
import { PermissionMatrixPanel } from "./PermissionMatrixPanel";
import { RoleFormModal } from "./RoleFormModal";

export function RolesTab() {
  const {
    adminRoles,
    adminUsers,
    canDo,
    duplicateAdminRole,
    archiveAdminRole,
  } = useCustomers();

  const canManage = canDo("admin-users", "manage_permissions");
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<AdminRoleRecord | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<AdminRoleRecord | null>(
    null,
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const visibleRoles = adminRoles.filter((r) =>
    showArchived ? true : !r.isArchived,
  );
  const selectedRole = selectedRoleId
    ? adminRoles.find((r) => r.id === selectedRoleId)
    : undefined;

  const getAssignedCount = (roleId: string) =>
    adminUsers.filter((u) => u.roleId === roleId).length;

  if (selectedRole) {
    return (
      <PermissionMatrixPanel
        role={selectedRole}
        canManagePermissions={canManage}
        onBack={() => setSelectedRoleId(null)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <p className="text-xs text-muted-foreground">
            {adminRoles.filter((r) => !r.isArchived).length} active configurable role
            {adminRoles.filter((r) => !r.isArchived).length === 1 ? "" : "s"}
          </p>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-border-strong accent-[#1d4ed8]"
            />
            Show archived
          </label>
        </div>

        {canManage ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingRole(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Role
          </Button>
        ) : null}
      </div>

      {actionError ? (
        <div
          role="alert"
          className="rounded-xl border border-error-border bg-error-subtle px-4 py-3 text-xs font-medium text-error"
        >
          {actionError}
        </div>
      ) : null}

      <SurfaceCard className="overflow-hidden bg-surface p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-muted-foreground">
                <th className="px-5 py-3">Role Name</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Assigned Users</th>
                <th className="px-4 py-3">Permissions Summary</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleRoles.map((role) => {
                const assignedCount = getAssignedCount(role.id);
                return (
                  <tr
                    key={role.id}
                    className="transition-colors hover:bg-surface-muted/30"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-foreground">
                          {role.name}
                        </span>
                        {role.isSystemProtected ? (
                          <StatusTag variant="brand">System</StatusTag>
                        ) : null}
                        {role.isArchived ? (
                          <StatusTag variant="neutral">Archived</StatusTag>
                        ) : null}
                      </div>
                      <p className="font-mono text-[11px] text-subtle-foreground">
                        {role.id}
                      </p>
                    </td>
                    <td className="max-w-[290px] px-4 py-3.5 text-xs leading-relaxed text-muted-foreground">
                      {role.description}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-foreground">
                      {assignedCount}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusTag
                        variant={
                          role.isSystemProtected ? "brand" : "neutral"
                        }
                      >
                        {summarizeRolePermissions(role)}
                      </StatusTag>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground tabular-nums">
                      {formatShortDate(role.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setActionError(null);
                            setSelectedRoleId(role.id);
                          }}
                        >
                          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                          Permissions
                        </Button>
                        {canManage && !role.isArchived ? (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit ${role.name}`}
                              title="Edit role details"
                              onClick={() => {
                                setActionError(null);
                                setEditingRole(role);
                                setFormOpen(true);
                              }}
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Duplicate ${role.name}`}
                              title="Duplicate role"
                              onClick={() => {
                                setActionError(null);
                                const res = duplicateAdminRole(role.id);
                                if (!res.ok) setActionError(res.error ?? "Duplicate failed.");
                              }}
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                            {!role.isSystemProtected ? (
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Archive ${role.name}`}
                                title={
                                  assignedCount > 0
                                    ? "Reassign users before archiving"
                                    : "Archive role"
                                }
                                onClick={() => {
                                  setActionError(null);
                                  setArchiveTarget(role);
                                }}
                              >
                                <Archive className="h-3.5 w-3.5 text-error" aria-hidden="true" />
                              </Button>
                            ) : null}
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SurfaceCard>

      <RoleFormModal
        open={formOpen}
        editingRole={editingRole}
        onClose={() => {
          setFormOpen(false);
          setEditingRole(null);
        }}
        onCreated={(created) => {
          setSelectedRoleId(created.id);
        }}
      />

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title={`Archive "${archiveTarget?.name ?? ""}"?`}
        description={
          archiveTarget && getAssignedCount(archiveTarget.id) > 0
            ? `This role is currently assigned to ${getAssignedCount(archiveTarget.id)} admin user(s). Reassign all users to another role before archiving.`
            : "Archived roles remain in history for audit visibility but can no longer be assigned to admin users."
        }
        confirmLabel="Archive Role"
        confirmVariant="danger"
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (!archiveTarget) return;
          const res = archiveAdminRole(archiveTarget.id);
          if (!res.ok) {
            setActionError(res.error ?? "Cannot archive role.");
          }
          setArchiveTarget(null);
        }}
      />
    </div>
  );
}
