"use client";

import { useState } from "react";
import { AlertTriangle, Check, CheckSquare, RotateCcw, Shield, Square } from "lucide-react";
import type {
  AdminRoleRecord,
  ModulePermissionsMap,
  PermissionAction,
  PermissionModuleKey,
} from "@/types";
import { useCustomers } from "@/components/customers";
import { Button, StatusTag, SurfaceCard } from "@/components/ui";
import {
  ALL_PERMISSION_ACTIONS,
  PERMISSION_ACTION_LABELS,
  PERMISSION_MODULES,
  arePermissionsEqual,
  buildAllApplicablePermissions,
  clonePermissionsMap,
  countGrantedPermissions,
  summarizeRolePermissions,
} from "@/lib";

interface PermissionMatrixPanelProps {
  role: AdminRoleRecord;
  canManagePermissions: boolean;
  onBack?: () => void;
}

function PermissionMatrixContent({
  role,
  canManagePermissions,
  onBack,
}: PermissionMatrixPanelProps) {
  const { updateRolePermissions } = useCustomers();
  const [draft, setDraft] = useState<ModulePermissionsMap>(() =>
    clonePermissionsMap(role.permissions),
  );
  const [error, setError] = useState<string | null>(null);

  const isDirty = !arePermissionsEqual(draft, role.permissions);
  const isReadOnly = !canManagePermissions || role.isArchived;
  const counts = countGrantedPermissions(draft);

  const toggleAction = (moduleKey: PermissionModuleKey, action: PermissionAction) => {
    if (isReadOnly) return;
    setError(null);
    setDraft((prev) => {
      const current = new Set(prev[moduleKey] ?? []);
      if (current.has(action)) {
        current.delete(action);
        // Removing "view" clears dependent actions so a role never gets edit without view
        if (action === "view") {
          current.clear();
        }
      } else {
        current.add(action);
        // Granting any mutating/export action automatically enables "view"
        if (action !== "view") {
          current.add("view");
        }
      }
      return {
        ...prev,
        [moduleKey]: Array.from(current),
      };
    });
  };

  const handleSelectAll = () => {
    if (isReadOnly) return;
    setError(null);
    setDraft(buildAllApplicablePermissions());
  };

  const handleClearAll = () => {
    if (isReadOnly) return;
    setError(null);
    setDraft({});
  };

  const handleCancel = () => {
    setError(null);
    setDraft(clonePermissionsMap(role.permissions));
  };

  const handleSave = () => {
    setError(null);
    const result = updateRolePermissions(role.id, draft);
    if (!result.ok) {
      setError(result.error ?? "Failed to save permissions.");
    }
  };

  return (
    <SurfaceCard className="overflow-hidden bg-surface p-0">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Shield className="h-4 w-4 text-brand" aria-hidden="true" />
            <h3 className="text-base font-semibold text-foreground">
              {role.name} — Permission Matrix
            </h3>
            {role.isSystemProtected ? (
              <StatusTag variant="brand">System Role</StatusTag>
            ) : null}
            {role.isArchived ? (
              <StatusTag variant="neutral">Archived</StatusTag>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">
            {role.description} ·{" "}
            <span className="font-medium text-foreground">
              {counts.grantedActions}/{counts.totalApplicableActions} permissions enabled
            </span>{" "}
            ({summarizeRolePermissions({ ...role, permissions: draft })})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onBack ? (
            <Button variant="ghost" size="sm" onClick={onBack}>
              All Roles
            </Button>
          ) : null}
          <Button
            variant="outline"
            size="sm"
            onClick={handleSelectAll}
            disabled={isReadOnly}
          >
            <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Select All Applicable
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearAll}
            disabled={isReadOnly}
          >
            <Square className="h-3.5 w-3.5" aria-hidden="true" />
            Clear Permissions
          </Button>
        </div>
      </div>

      {/* Unsaved Changes Warning */}
      {isDirty ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-warning-border bg-warning-subtle px-5 py-2.5 text-xs text-warning"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            You have unsaved permission changes for &ldquo;{role.name}&rdquo;.
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCancel}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Cancel Changes
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave}>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Save Changes
            </Button>
          </div>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="border-b border-error-border bg-error-subtle px-5 py-2.5 text-xs font-medium text-error"
        >
          {error}
        </div>
      ) : null}

      {!canManagePermissions ? (
        <div className="border-b border-border bg-surface-muted/60 px-5 py-2.5 text-xs text-muted-foreground">
          Read-only view: your active role does not have{" "}
          <span className="font-medium text-foreground">Manage Permissions</span>{" "}
          access.
        </div>
      ) : null}

      {/* Matrix Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-surface-muted/60 text-muted-foreground">
              <th className="sticky left-0 z-10 min-w-[210px] border-r border-border bg-surface-muted px-5 py-3 font-semibold text-foreground">
                Module
              </th>
              {ALL_PERMISSION_ACTIONS.map((action) => (
                <th
                  key={action}
                  className="px-2.5 py-3 text-center font-medium whitespace-nowrap"
                >
                  {PERMISSION_ACTION_LABELS[action]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {PERMISSION_MODULES.map((mod) => {
              const grantedSet = new Set(draft[mod.key] ?? []);
              return (
                <tr key={mod.key} className="hover:bg-surface-muted/30">
                  <td className="sticky left-0 z-10 border-r border-border bg-surface px-5 py-3">
                    <p className="text-sm font-medium text-foreground">{mod.label}</p>
                    <p className="text-[11px] text-subtle-foreground">
                      {mod.description}
                    </p>
                  </td>
                  {ALL_PERMISSION_ACTIONS.map((action) => {
                    const isApplicable = mod.applicableActions.includes(action);
                    if (!isApplicable) {
                      return (
                        <td
                          key={action}
                          className="px-2.5 py-3 text-center text-subtle-foreground/60"
                          title="Not applicable for this module"
                        >
                          —
                        </td>
                      );
                    }
                    const checked = grantedSet.has(action);
                    return (
                      <td key={action} className="px-2.5 py-3 text-center">
                        <label className="inline-flex cursor-pointer items-center justify-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={isReadOnly}
                            aria-label={`${mod.label}: ${PERMISSION_ACTION_LABELS[action]}`}
                            onChange={() => toggleAction(mod.key, action)}
                            className="h-4 w-4 rounded border-border-strong accent-[#1d4ed8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 disabled:cursor-not-allowed disabled:opacity-50"
                          />
                        </label>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer Save / Cancel Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-muted/40 px-5 py-3.5">
        <p className="text-[11px] text-muted-foreground">
          Unavailable permissions are denied by default. Client-side checks are a
          frontend demonstration only — production security requires server-side
          authorization and Supabase RLS.
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCancel}
            disabled={!isDirty || isReadOnly}
          >
            Cancel Changes
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            disabled={!isDirty || isReadOnly}
          >
            Save Changes
          </Button>
        </div>
      </div>
    </SurfaceCard>
  );
}

export function PermissionMatrixPanel(props: PermissionMatrixPanelProps) {
  return (
    <PermissionMatrixContent
      key={`${props.role.id}-${props.role.updatedAt}`}
      {...props}
    />
  );
}
