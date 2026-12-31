"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { AdminRoleRecord } from "@/types";
import { useCustomers } from "@/components/customers";
import { Button, Input } from "@/components/ui";

interface RoleFormModalProps {
  open: boolean;
  editingRole?: AdminRoleRecord | null;
  onClose: () => void;
  onCreated?: (role: AdminRoleRecord) => void;
}

function RoleFormContent({
  editingRole,
  onClose,
  onCreated,
}: {
  editingRole?: AdminRoleRecord | null;
  onClose: () => void;
  onCreated?: (role: AdminRoleRecord) => void;
}) {
  const { createAdminRole, updateAdminRole } = useCustomers();
  const [name, setName] = useState(editingRole?.name ?? "");
  const [description, setDescription] = useState(editingRole?.description ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const result = editingRole
      ? updateAdminRole(editingRole.id, { name, description })
      : createAdminRole({ name, description });

    if (!result.ok) {
      setError(result.error ?? "Unable to save role.");
      return;
    }

    if (!editingRole && result.data) {
      onCreated?.(result.data);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={editingRole ? "Edit role" : "Create role"}
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface shadow-popover">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {editingRole ? "Edit Role Details" : "Create New Role"}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {editingRole
                ? `Update name and description for ${editingRole.name}.`
                : "New roles start with Overview (View) and can be customized in the Permission Matrix."}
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
          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-error-border bg-error-subtle px-3.5 py-2.5 text-xs font-medium text-error"
            >
              {error}
            </div>
          ) : null}

          <Input
            label="Role Name"
            placeholder="e.g. Regional Manager"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label
              htmlFor="role-description"
              className="block text-sm font-medium text-foreground"
            >
              Description
            </label>
            <textarea
              id="role-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize which modules and workflows this role should access..."
              className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingRole ? "Save Role" : "Create Role"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function RoleFormModal({
  open,
  editingRole,
  onClose,
  onCreated,
}: RoleFormModalProps) {
  if (!open) return null;
  return (
    <RoleFormContent
      key={editingRole?.id ?? "new-role"}
      editingRole={editingRole}
      onClose={onClose}
      onCreated={onCreated}
    />
  );
}
