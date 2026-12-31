"use client";

import { CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui";

interface SettingsFormActionsProps {
  isDirty: boolean;
  canEdit: boolean;
  errorMessage?: string | null;
  successMessage?: string | null;
  onCancel: () => void;
  onSave: () => void;
}

export function SettingsFormActions({
  isDirty,
  canEdit,
  errorMessage,
  successMessage,
  onCancel,
  onSave,
}: SettingsFormActionsProps) {
  return (
    <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 text-xs">
        {errorMessage ? (
          <p className="flex items-center gap-1.5 text-error" role="alert">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </p>
        ) : successMessage && !isDirty ? (
          <p className="flex items-center gap-1.5 text-success">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{successMessage}</span>
          </p>
        ) : isDirty ? (
          <p className="font-medium text-warning">
            You have unsaved changes in this section.
          </p>
        ) : !canEdit ? (
          <p className="text-muted-foreground">
            Read-only preview. Editing requires settings:edit permission.
          </p>
        ) : (
          <p className="text-subtle-foreground">
            All changes in this section are saved.
          </p>
        )}
      </div>

      {canEdit ? (
        <div className="flex shrink-0 items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!isDirty}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={!isDirty}
            onClick={onSave}
          >
            Save Changes
          </Button>
        </div>
      ) : null}
    </div>
  );
}
