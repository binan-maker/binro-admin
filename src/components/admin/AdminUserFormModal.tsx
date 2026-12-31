"use client";

import { useState } from "react";
import { Info, X } from "lucide-react";
import type { AdminAccessStatus, AdminUserRecord } from "@/types";
import { useCustomers } from "@/components/customers";
import { Button, Input, Select } from "@/components/ui";
import { ADMIN_STATUS_OPTIONS } from "@/lib";

interface AdminUserFormModalProps {
  open: boolean;
  editingUser?: AdminUserRecord | null;
  onClose: () => void;
}

function AdminUserFormContent({
  editingUser,
  onClose,
}: {
  editingUser?: AdminUserRecord | null;
  onClose: () => void;
}) {
  const { adminRoles, createAdminUser, updateAdminUser } = useCustomers();
  const activeRoles = adminRoles.filter((r) => !r.isArchived);

  const [name, setName] = useState(editingUser?.name ?? "");
  const [email, setEmail] = useState(editingUser?.email ?? "");
  const [roleId, setRoleId] = useState(
    editingUser?.roleId ?? activeRoles[0]?.id ?? "",
  );
  const [status, setStatus] = useState<AdminAccessStatus>(
    editingUser?.status ?? "invitation_pending",
  );
  const [internalNotes, setInternalNotes] = useState(
    editingUser?.internalNotes ?? "",
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const payload = {
      name,
      email,
      roleId,
      status,
      internalNotes,
    };

    const result = editingUser
      ? updateAdminUser(editingUser.id, payload)
      : createAdminUser(payload);

    if (!result.ok) {
      setError(result.error ?? "Could not save admin user.");
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={editingUser ? "Edit admin user" : "Add admin user"}
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-border bg-surface shadow-popover">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {editingUser ? "Edit Admin User" : "Add Admin User"}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {editingUser
                ? `Update demo profile and role assignment for ${editingUser.id}.`
                : "Create an internal BinRo team member record (demo data only)."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {!editingUser ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-brand-border bg-brand-subtle px-3.5 py-2.5 text-xs text-foreground">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                aria-hidden="true"
              />
              <span>
                Real email invitations, account provisioning, and authentication
                are not enabled in this stage. This creates a local demo record
                until Supabase authentication is integrated.
              </span>
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-error-border bg-error-subtle px-3.5 py-2.5 text-xs font-medium text-error"
            >
              {error}
            </div>
          ) : null}

          <Input
            label="Full Name"
            placeholder="e.g. Siddharth Menon"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="e.g. siddharth@binro.example"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Assigned Role"
              value={roleId}
              options={activeRoles.map((r) => ({
                value: r.id,
                label: r.name,
              }))}
              onChange={(e) => setRoleId(e.target.value)}
            />

            <Select
              label="Account Status"
              value={status}
              options={ADMIN_STATUS_OPTIONS}
              onChange={(e) => setStatus(e.target.value as AdminAccessStatus)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-internal-notes"
              className="block text-sm font-medium text-foreground"
            >
              Internal Notes
            </label>
            <textarea
              id="admin-internal-notes"
              rows={3}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Optional team responsibilities, shift coverage, or onboarding note..."
              className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingUser ? "Save Changes" : "Add Demo Admin User"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminUserFormModal({
  open,
  editingUser,
  onClose,
}: AdminUserFormModalProps) {
  if (!open) return null;
  return (
    <AdminUserFormContent
      key={editingUser?.id ?? "new-admin-user"}
      editingUser={editingUser}
      onClose={onClose}
    />
  );
}
