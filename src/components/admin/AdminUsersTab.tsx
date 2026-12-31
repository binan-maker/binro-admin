"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  Pencil,
  ShieldAlert,
  UserCheck,
  UserMinus,
  Users,
} from "lucide-react";
import type {
  AdminAccessStatus,
  AdminUserRecord,
  AdminUserSortField,
  SortDirection,
} from "@/types";
import { useCustomers } from "@/components/customers";
import {
  Button,
  ConfirmDialog,
  EmptyState,
  SearchInput,
  Select,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  ADMIN_STATUS_LABELS,
  ADMIN_STATUS_OPTIONS,
  ADMIN_STATUS_VARIANTS,
  formatShortDate,
  formatTicketDateTime,
} from "@/lib";
import { AdminUserFormModal } from "./AdminUserFormModal";

const PAGE_SIZE = 10;

export function AdminUsersTab() {
  const {
    adminUsers,
    adminRoles,
    activeAdminId,
    canDo,
    changeAdminUserStatus,
  } = useCustomers();

  const canEdit = canDo("admin-users", "edit");
  const canToggleStatus = canDo("admin-users", "suspend_activate");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | AdminAccessStatus>("");
  const [sortField, setSortField] = useState<AdminUserSortField>("id");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [page, setPage] = useState(1);

  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [pendingStatusAction, setPendingStatusAction] = useState<{
    user: AdminUserRecord;
    nextStatus: AdminAccessStatus;
  } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const roleMap = new Map(adminRoles.map((r) => [r.id, r]));

  const filtered = adminUsers.filter((user) => {
    if (roleFilter && user.roleId !== roleFilter) return false;
    if (statusFilter && user.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (q) {
      const hay = `${user.id} ${user.name} ${user.email}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0;
    if (sortField === "id") cmp = a.id.localeCompare(b.id);
    else if (sortField === "name") cmp = a.name.localeCompare(b.name);
    else if (sortField === "email") cmp = a.email.localeCompare(b.email);
    else if (sortField === "role") {
      cmp = (roleMap.get(a.roleId)?.name ?? "").localeCompare(
        roleMap.get(b.roleId)?.name ?? "",
      );
    } else if (sortField === "status") cmp = a.status.localeCompare(b.status);
    else if (sortField === "lastActiveAt") {
      cmp = (a.lastActiveAt ?? "").localeCompare(b.lastActiveAt ?? "");
    } else cmp = a.createdAt.localeCompare(b.createdAt);
    return sortDir === "asc" ? cmp : -cmp;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = sorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleSort = (field: AdminUserSortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const renderSortIcon = (field: AdminUserSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
    );
  };

  const triggerStatusAction = (
    user: AdminUserRecord,
    nextStatus: AdminAccessStatus,
  ) => {
    setActionError(null);
    if (nextStatus === "inactive" || nextStatus === "suspended") {
      setPendingStatusAction({ user, nextStatus });
      return;
    }
    const res = changeAdminUserStatus(user.id, nextStatus);
    if (!res.ok) setActionError(res.error ?? "Status change failed.");
  };

  return (
    <div className="space-y-4">
      {actionError ? (
        <div
          role="alert"
          className="rounded-xl border border-error-border bg-error-subtle px-4 py-3 text-xs font-medium text-error"
        >
          {actionError}
        </div>
      ) : null}

      {/* Filter Bar */}
      <SurfaceCard className="bg-surface p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            onClear={() => {
              setSearch("");
              setPage(1);
            }}
            placeholder="Search name, email, or admin ID..."
          />
          <Select
            aria-label="Filter by role"
            value={roleFilter}
            options={[
              { value: "", label: "All Roles" },
              ...adminRoles.map((r) => ({
                value: r.id,
                label: r.isArchived ? `${r.name} (Archived)` : r.name,
              })),
            ]}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
          />
          <Select
            aria-label="Filter by access status"
            value={statusFilter}
            options={[
              { value: "", label: "All Access Statuses" },
              ...ADMIN_STATUS_OPTIONS,
            ]}
            onChange={(e) => {
              setStatusFilter(e.target.value as "" | AdminAccessStatus);
              setPage(1);
            }}
          />
        </div>
      </SurfaceCard>

      {/* Users Table */}
      <SurfaceCard className="overflow-hidden bg-surface p-0">
        {pageRows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title="No matching admin users"
              description="Try clearing your search, role, or access status filter."
            />
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[920px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-muted-foreground">
                    <th className="px-5 py-3">
                      <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("id")}>
                        Admin ID {renderSortIcon("id")}
                      </button>
                    </th>
                    <th className="px-3 py-3">
                      <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("name")}>
                        Name {renderSortIcon("name")}
                      </button>
                    </th>
                    <th className="px-3 py-3">
                      <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("email")}>
                        Email {renderSortIcon("email")}
                      </button>
                    </th>
                    <th className="px-3 py-3">
                      <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("role")}>
                        Assigned Role {renderSortIcon("role")}
                      </button>
                    </th>
                    <th className="px-3 py-3">
                      <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("status")}>
                        Access Status {renderSortIcon("status")}
                      </button>
                    </th>
                    <th className="px-3 py-3">
                      <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("lastActiveAt")}>
                        Last Active {renderSortIcon("lastActiveAt")}
                      </button>
                    </th>
                    <th className="px-3 py-3">
                      <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("createdAt")}>
                        Created {renderSortIcon("createdAt")}
                      </button>
                    </th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pageRows.map((user) => {
                    const role = roleMap.get(user.roleId);
                    const isSelf = user.id === activeAdminId;
                    return (
                      <tr
                        key={user.id}
                        className="transition-colors hover:bg-surface-muted/30"
                      >
                        <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                          {user.id}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-subtle text-[11px] font-semibold text-brand">
                              {user.initials}
                            </span>
                            <div className="min-w-0">
                              <Link
                                href={`/admin-users/${user.id}`}
                                className="font-medium text-foreground hover:text-brand hover:underline"
                              >
                                {user.name}
                              </Link>
                              {isSelf ? (
                                <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-brand">
                                  Active Preview
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-xs text-muted-foreground">
                          {user.email}
                        </td>
                        <td className="px-3 py-3">
                          <StatusTag variant={role?.isSystemProtected ? "brand" : "neutral"}>
                            {role?.name ?? "Unassigned"}
                          </StatusTag>
                        </td>
                        <td className="px-3 py-3">
                          <StatusTag variant={ADMIN_STATUS_VARIANTS[user.status]}>
                            {ADMIN_STATUS_LABELS[user.status]}
                          </StatusTag>
                        </td>
                        <td className="px-3 py-3 font-mono text-xs text-muted-foreground tabular-nums">
                          {user.lastActiveAt
                            ? formatTicketDateTime(user.lastActiveAt)
                            : "Never"}
                        </td>
                        <td className="px-3 py-3 font-mono text-xs text-muted-foreground tabular-nums">
                          {formatShortDate(user.createdAt)}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              href={`/admin-users/${user.id}`}
                              aria-label={`View ${user.name}`}
                              title="View details"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                            {canEdit ? (
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Edit ${user.name}`}
                                title="Edit admin user"
                                onClick={() => setEditingUser(user)}
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </Button>
                            ) : null}
                            {canToggleStatus ? (
                              user.status === "active" ? (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Deactivate ${user.name}`}
                                    title="Deactivate user"
                                    onClick={() => triggerStatusAction(user, "inactive")}
                                  >
                                    <UserMinus className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Suspend ${user.name}`}
                                    title="Suspend user"
                                    onClick={() => triggerStatusAction(user, "suspended")}
                                  >
                                    <ShieldAlert className="h-3.5 w-3.5 text-error" aria-hidden="true" />
                                  </Button>
                                </>
                              ) : (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Activate ${user.name}`}
                                  title="Activate user"
                                  onClick={() => triggerStatusAction(user, "active")}
                                >
                                  <UserCheck className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                                </Button>
                              )
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <ul className="divide-y divide-border md:hidden">
              {pageRows.map((user) => {
                const role = roleMap.get(user.roleId);
                return (
                  <li key={user.id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-subtle text-xs font-semibold text-brand">
                          {user.initials}
                        </span>
                        <div>
                          <Link
                            href={`/admin-users/${user.id}`}
                            className="font-medium text-foreground hover:text-brand hover:underline"
                          >
                            {user.name}
                          </Link>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      <StatusTag variant={ADMIN_STATUS_VARIANTS[user.status]}>
                        {ADMIN_STATUS_LABELS[user.status]}
                      </StatusTag>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <StatusTag variant={role?.isSystemProtected ? "brand" : "neutral"}>
                        {role?.name ?? "Unassigned"}
                      </StatusTag>
                      <span className="font-mono text-subtle-foreground">{user.id}</span>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-3 text-xs text-muted-foreground">
              <span>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, sorted.length)} of {sorted.length} admin users
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="font-mono tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </SurfaceCard>

      <AdminUserFormModal
        open={Boolean(editingUser)}
        editingUser={editingUser}
        onClose={() => setEditingUser(null)}
      />

      <ConfirmDialog
        open={Boolean(pendingStatusAction)}
        title={
          pendingStatusAction?.nextStatus === "suspended"
            ? `Suspend ${pendingStatusAction.user.name}?`
            : `Deactivate ${pendingStatusAction?.user.name ?? ""}?`
        }
        description={
          pendingStatusAction?.nextStatus === "suspended"
            ? "Suspended users immediately lose access in the frontend demo until reactivated. Their profile and activity history are strictly preserved."
            : "Deactivated users cannot perform administrative actions until reactivated. Their activity history is preserved."
        }
        confirmLabel={
          pendingStatusAction?.nextStatus === "suspended"
            ? "Suspend Account"
            : "Deactivate Account"
        }
        confirmVariant={
          pendingStatusAction?.nextStatus === "suspended" ? "danger" : "primary"
        }
        onClose={() => setPendingStatusAction(null)}
        onConfirm={() => {
          if (!pendingStatusAction) return;
          const res = changeAdminUserStatus(
            pendingStatusAction.user.id,
            pendingStatusAction.nextStatus,
          );
          if (!res.ok) setActionError(res.error ?? "Status change failed.");
          setPendingStatusAction(null);
        }}
      />
    </div>
  );
}
