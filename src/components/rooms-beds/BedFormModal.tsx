"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button, Input, Select } from "@/components/ui";
import { BED_MANUAL_STATUS_OPTIONS } from "@/lib";
import type { Bed, BedFormInput, BedStatus } from "@/types";

interface BedFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  roomNumber: string;
  initialBed?: Bed | null;
  onClose: () => void;
  onSubmit: (input: BedFormInput) => { ok: boolean; error?: string };
}

function BedFormBody({
  mode,
  roomNumber,
  initialBed,
  onClose,
  onSubmit,
}: Omit<BedFormModalProps, "open">) {
  const isExistingOccupied = mode === "edit" && initialBed?.status === "occupied";
  const [label, setLabel] = useState(initialBed?.label ?? `${roomNumber}-`);
  const [status, setStatus] = useState<BedStatus>(
    initialBed?.status ?? "available",
  );
  const [notes, setNotes] = useState(initialBed?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!label.trim()) {
      setError("Bed label is required.");
      return;
    }
    const result = onSubmit({ label, status, notes });
    if (!result.ok) {
      setError(result.error ?? "Unable to save bed.");
      return;
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-error-border bg-error-subtle px-3.5 py-2.5 text-xs text-error"
        >
          {error}
        </div>
      ) : null}

      <Input
        label="Bed Label"
        placeholder={`e.g. ${roomNumber}-A`}
        value={label}
        onChange={(e) => {
          setLabel(e.target.value);
          setError(null);
        }}
        helperText="Must be unique within this room."
        required
      />

      <Select
        label="Bed Status"
        value={status}
        disabled={isExistingOccupied}
        onChange={(e) => {
          setStatus(e.target.value as BedStatus);
          setError(null);
        }}
        options={
          isExistingOccupied
            ? [{ value: "occupied", label: "Occupied (Managed via Tenant)" }]
            : BED_MANUAL_STATUS_OPTIONS
        }
        helperText={
          isExistingOccupied
            ? "Occupied beds cannot be released here. Transfer or move out the assigned tenant first to preserve tenancy history."
            : "Only a valid tenant assignment can mark a bed as Occupied. Reserved beds are excluded from Occupied totals."
        }
      />

      <div className="space-y-1.5">
        <label
          htmlFor="bed-notes"
          className="block text-sm font-medium text-foreground"
        >
          Notes (Optional)
        </label>
        <textarea
          id="bed-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Window side, lower bunk, maintenance notes..."
          className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" size="sm" type="submit">
          {mode === "create" ? "Add Bed" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

export function BedFormModal(props: BedFormModalProps) {
  const { open, mode, roomNumber, initialBed, onClose } = props;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bed-modal-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-popover)]">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="bed-modal-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              {mode === "create"
                ? `Add Bed to Room ${roomNumber}`
                : `Edit Bed ${initialBed?.label ?? ""}`}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Manage individual bed label, status, and notes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-7 w-7 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <BedFormBody
          key={`${mode}-${initialBed?.id ?? roomNumber}`}
          mode={mode}
          roomNumber={roomNumber}
          initialBed={initialBed}
          onClose={onClose}
          onSubmit={props.onSubmit}
        />
      </div>
    </div>
  );
}
