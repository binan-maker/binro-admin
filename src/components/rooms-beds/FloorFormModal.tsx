"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button, Input, Select } from "@/components/ui";
import type { Customer, Floor, FloorFormInput, Property } from "@/types";

interface FloorFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  customers: readonly Customer[];
  properties: readonly Property[];
  defaultCustomerId?: string;
  defaultPropertyId?: string;
  initialFloor?: Floor | null;
  onClose: () => void;
  onSubmit: (input: FloorFormInput) => { ok: boolean; error?: string };
}

function FloorFormBody({
  mode,
  customers,
  properties,
  defaultCustomerId,
  defaultPropertyId,
  initialFloor,
  onClose,
  onSubmit,
}: Omit<FloorFormModalProps, "open">) {
  const initialProp =
    (initialFloor
      ? properties.find((p) => p.id === initialFloor.propertyId)
      : defaultPropertyId
        ? properties.find((p) => p.id === defaultPropertyId)
        : undefined) ??
    (defaultCustomerId
      ? properties.find((p) => p.customerId === defaultCustomerId)
      : properties[0]);

  const [customerId, setCustomerId] = useState(
    initialProp?.customerId ?? defaultCustomerId ?? customers[0]?.id ?? "",
  );
  const [propertyId, setPropertyId] = useState(initialProp?.id ?? "");
  const [name, setName] = useState(initialFloor?.name ?? "");
  const [floorNumber, setFloorNumber] = useState(
    initialFloor ? String(initialFloor.floorNumber) : "",
  );
  const [error, setError] = useState<string | null>(null);

  const filteredProperties = properties.filter(
    (p) => !customerId || p.customerId === customerId,
  );

  const handleCustomerChange = (nextCustomerId: string) => {
    setCustomerId(nextCustomerId);
    const firstProp = properties.find((p) => p.customerId === nextCustomerId);
    setPropertyId(firstProp?.id ?? "");
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!propertyId) {
      setError("Select a property for this floor.");
      return;
    }
    if (!name.trim()) {
      setError("Floor name is required.");
      return;
    }
    if (floorNumber.trim() === "") {
      setError("Floor number is required (use 0 for Ground Floor).");
      return;
    }

    const result = onSubmit({ customerId, propertyId, name, floorNumber });
    if (!result.ok) {
      setError(result.error ?? "Unable to save floor.");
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Customer"
          value={customerId}
          disabled={mode === "edit"}
          onChange={(e) => handleCustomerChange(e.target.value)}
          options={customers.map((c) => ({
            value: c.id,
            label: `${c.businessName} (${c.id})`,
          }))}
        />
        <Select
          label="Property"
          value={propertyId}
          disabled={mode === "edit"}
          onChange={(e) => {
            setPropertyId(e.target.value);
            setError(null);
          }}
          options={
            filteredProperties.length > 0
              ? filteredProperties.map((p) => ({
                  value: p.id,
                  label: `${p.name} (${p.id})`,
                }))
              : [{ value: "", label: "No properties for customer" }]
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Floor Name"
          placeholder="e.g. Second Floor"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          required
        />
        <Input
          label="Floor Number"
          type="number"
          min={-2}
          max={50}
          placeholder="0 = Ground, 1 = First"
          value={floorNumber}
          onChange={(e) => {
            setFloorNumber(e.target.value);
            setError(null);
          }}
          helperText="Use 0 for Ground Floor, 1 for First Floor, etc."
          required
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" size="sm" type="submit">
          {mode === "create" ? "Add Floor" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

export function FloorFormModal(props: FloorFormModalProps) {
  const { open, mode, onClose, initialFloor, defaultPropertyId } = props;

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
      aria-labelledby="floor-modal-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-popover)]">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="floor-modal-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              {mode === "create" ? "Add Floor" : "Edit Floor"}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Floors organize rooms inside a specific PG property.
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

        <FloorFormBody
          key={`${mode}-${initialFloor?.id ?? defaultPropertyId ?? "new"}`}
          mode={mode}
          customers={props.customers}
          properties={props.properties}
          defaultCustomerId={props.defaultCustomerId}
          defaultPropertyId={props.defaultPropertyId}
          initialFloor={initialFloor}
          onClose={onClose}
          onSubmit={props.onSubmit}
        />
      </div>
    </div>
  );
}
