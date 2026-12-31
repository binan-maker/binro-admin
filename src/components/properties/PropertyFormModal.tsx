"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button, Input, Select } from "@/components/ui";
import { PROPERTY_STATUS_OPTIONS, PROPERTY_TYPE_OPTIONS } from "@/lib";
import type {
  Customer,
  Property,
  PropertyFormInput,
  PropertyStatus,
  PropertyType,
} from "@/types";

interface PropertyFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  customers: readonly Customer[];
  initialCustomerId?: string;
  initialProperty?: Property;
  onClose: () => void;
  onSubmit: (input: PropertyFormInput) => { ok: boolean; error?: string };
}

type FieldErrors = Partial<Record<keyof PropertyFormInput | "form", string>>;

function buildInitialValues(
  property?: Property,
  initialCustomerId?: string,
  firstCustomerId?: string,
): PropertyFormInput {
  return {
    customerId:
      property?.customerId ?? initialCustomerId ?? firstCustomerId ?? "",
    name: property?.name ?? "",
    propertyType: property?.propertyType ?? "boys_pg",
    description: property?.description ?? "",
    contactPhone: property?.contactPhone ?? "",
    contactEmail: property?.contactEmail ?? "",
    addressLine1: property?.address.line1 ?? "",
    addressLine2: property?.address.line2 ?? "",
    city: property?.address.city ?? "",
    state: property?.address.state ?? "",
    pinCode: property?.address.pinCode ?? "",
    country: property?.address.country ?? "India",
    floors: property ? String(property.floors) : "1",
    status: property?.status ?? "under_setup",
    adminNotes: property?.adminNotes ?? "",
  };
}

function validate(
  values: PropertyFormInput,
  mode: "create" | "edit",
): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.customerId) {
    errors.customerId = "Select an existing customer to own this property.";
  }
  if (!values.name.trim()) {
    errors.name = "Property name is required.";
  }
  if (!values.addressLine1.trim()) {
    errors.addressLine1 = "Address line 1 is required.";
  }
  if (!values.city.trim()) {
    errors.city = "City is required.";
  }
  if (!values.state.trim()) {
    errors.state = "State is required.";
  }
  if (!values.pinCode.trim()) {
    errors.pinCode = "PIN code is required.";
  } else if (values.pinCode.replace(/\D/g, "").length !== 6) {
    errors.pinCode = "PIN code must be 6 digits.";
  }

  if (values.contactEmail.trim()) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(values.contactEmail.trim())) {
      errors.contactEmail = "Enter a valid email address.";
    }
  }

  if (values.contactPhone.trim()) {
    const digits = values.contactPhone.replace(/\D/g, "");
    if (digits.length < 10) {
      errors.contactPhone = "Enter a valid 10-digit contact number.";
    }
  }

  if (mode === "create") {
    const parsedFloors = Number.parseInt(values.floors, 10);
    if (Number.isNaN(parsedFloors) || parsedFloors < 1 || parsedFloors > 50) {
      errors.floors = "Enter a floor count between 1 and 50.";
    }
  }

  return errors;
}

function PropertyFormDialogBody({
  mode,
  customers,
  initialCustomerId,
  initialProperty,
  onClose,
  onSubmit,
}: Omit<PropertyFormModalProps, "open">) {
  const [values, setValues] = useState<PropertyFormInput>(() =>
    buildInitialValues(initialProperty, initialCustomerId, customers[0]?.id),
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const selectedCustomer = customers.find((c) => c.id === values.customerId);
  const customerOptions = customers.map((customer) => ({
    value: customer.id,
    label: `${customer.ownerName} — ${customer.businessName} (${customer.id})`,
  }));

  const updateField = <K extends keyof PropertyFormInput>(
    field: K,
    value: PropertyFormInput[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate(values, mode);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const result = onSubmit(values);
    if (!result.ok) {
      setErrors({ form: result.error ?? "Could not save property." });
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-form-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-popover)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div>
            <h2
              id="property-form-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              {mode === "create" ? "Add Property" : "Edit Property"}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {mode === "create"
                ? "Register a PG property under an existing customer and generate its initial floor records."
                : `Update details for ${initialProperty?.id}. Ownership cannot be changed silently during edit.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {customers.length === 0 ? (
          <div className="space-y-4 px-6 py-10 text-center">
            <p className="text-sm font-medium text-foreground">
              No customers are available yet.
            </p>
            <p className="text-xs text-muted-foreground">
              Every property must belong to an existing customer account. Create a
              customer first before registering a property.
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Link
                href="/customers"
                onClick={onClose}
                className="inline-flex h-8 items-center rounded-lg bg-brand px-3.5 text-xs font-medium text-white hover:bg-brand-hover"
              >
                Go to Customers
              </Link>
            </div>
          </div>
        ) : (
          <>
            <form
              id="property-form"
              onSubmit={handleSubmit}
              noValidate
              className="sidebar-scroll flex-1 space-y-6 overflow-y-auto px-6 py-5"
            >
              {errors.form ? (
                <div
                  role="alert"
                  className="rounded-lg border border-error-border bg-error-subtle px-3.5 py-2.5 text-xs font-medium text-error"
                >
                  {errors.form}
                </div>
              ) : null}

              {/* Section A: Customer Association */}
              <fieldset className="space-y-3">
                <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Section A · Customer Association
                </legend>
                <Select
                  label="Select Customer *"
                  value={values.customerId}
                  options={customerOptions}
                  disabled={mode === "edit"}
                  error={errors.customerId}
                  helperText={
                    mode === "edit"
                      ? "Property ownership is locked during edit to prevent accidental reassignment."
                      : "Only existing registered customers can be selected."
                  }
                  onChange={(e) => updateField("customerId", e.target.value)}
                />

                {selectedCustomer ? (
                  <div className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-surface p-3 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-subtle-foreground">Business Name</span>
                      <p className="mt-0.5 font-medium text-foreground">
                        {selectedCustomer.businessName}
                      </p>
                    </div>
                    <div>
                      <span className="text-subtle-foreground">Owner Name</span>
                      <p className="mt-0.5 font-medium text-foreground">
                        {selectedCustomer.ownerName}
                      </p>
                    </div>
                    <div>
                      <span className="text-subtle-foreground">Contact</span>
                      <p className="mt-0.5 font-mono text-foreground">
                        {selectedCustomer.phone || selectedCustomer.email || "—"}
                      </p>
                    </div>
                  </div>
                ) : null}
              </fieldset>

              {/* Section B: Property Information */}
              <fieldset className="space-y-4 border-t border-border pt-5">
                <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Section B · Property Information
                </legend>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      label="Property Name *"
                      value={values.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="e.g. Cedar Living — Bellandur"
                      error={errors.name}
                      required
                    />
                  </div>
                  <Select
                    label="Property Type *"
                    value={values.propertyType}
                    options={PROPERTY_TYPE_OPTIONS}
                    onChange={(e) =>
                      updateField("propertyType", e.target.value as PropertyType)
                    }
                  />
                  <Input
                    label="Property Contact Number"
                    type="tel"
                    value={values.contactPhone}
                    onChange={(e) =>
                      updateField("contactPhone", e.target.value)
                    }
                    placeholder="9845012345"
                    error={errors.contactPhone}
                  />
                  <Input
                    label="Property Email (Optional)"
                    type="email"
                    value={values.contactEmail}
                    onChange={(e) =>
                      updateField("contactEmail", e.target.value)
                    }
                    placeholder="property@example.com"
                    error={errors.contactEmail}
                  />
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="property-description"
                      className="mb-1.5 block text-sm font-medium text-foreground"
                    >
                      Property Description (Optional)
                    </label>
                    <textarea
                      id="property-description"
                      rows={2}
                      value={values.description}
                      onChange={(e) =>
                        updateField("description", e.target.value)
                      }
                      placeholder="Short summary of the PG building, target residents, or highlights..."
                      className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground transition-colors focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
                    />
                  </div>
                </div>
              </fieldset>

              {/* Section C: Address Information */}
              <fieldset className="space-y-4 border-t border-border pt-5">
                <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Section C · Address Information
                </legend>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      label="Address Line 1 *"
                      value={values.addressLine1}
                      onChange={(e) =>
                        updateField("addressLine1", e.target.value)
                      }
                      placeholder="Building number, street name"
                      error={errors.addressLine1}
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Input
                      label="Address Line 2 (Optional)"
                      value={values.addressLine2}
                      onChange={(e) =>
                        updateField("addressLine2", e.target.value)
                      }
                      placeholder="Area, landmark, or locality"
                    />
                  </div>
                  <Input
                    label="City *"
                    value={values.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="e.g. Bengaluru"
                    error={errors.city}
                    required
                  />
                  <Input
                    label="State *"
                    value={values.state}
                    onChange={(e) => updateField("state", e.target.value)}
                    placeholder="e.g. Karnataka"
                    error={errors.state}
                    required
                  />
                  <Input
                    label="PIN Code *"
                    inputMode="numeric"
                    maxLength={6}
                    value={values.pinCode}
                    onChange={(e) => updateField("pinCode", e.target.value)}
                    placeholder="560038"
                    error={errors.pinCode}
                    required
                  />
                  <Input
                    label="Country"
                    value={values.country}
                    onChange={(e) => updateField("country", e.target.value)}
                    placeholder="India"
                  />
                </div>
              </fieldset>

              {/* Section D: Property Configuration */}
              <fieldset className="space-y-4 border-t border-border pt-5">
                <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Section D · Property Configuration
                </legend>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label={
                      mode === "create"
                        ? "Initial Number of Floors"
                        : "Number of Floors (Derived)"
                    }
                    type="number"
                    min={mode === "create" ? 1 : 0}
                    max={50}
                    value={values.floors}
                    disabled={mode === "edit"}
                    readOnly={mode === "edit"}
                    onChange={(e) => updateField("floors", e.target.value)}
                    error={errors.floors}
                    helperText={
                      mode === "edit"
                        ? "Derived from existing floor records. Add or remove floors in Rooms & Beds."
                        : "Creates this many initial floor records (Ground Floor, First Floor, etc.)."
                    }
                  />
                  <Select
                    label="Property Status"
                    value={values.status}
                    options={PROPERTY_STATUS_OPTIONS}
                    onChange={(e) =>
                      updateField("status", e.target.value as PropertyStatus)
                    }
                  />
                </div>
                <div>
                  <label
                    htmlFor="property-admin-notes"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    Internal Admin Notes (Optional)
                  </label>
                  <textarea
                    id="property-admin-notes"
                    rows={2}
                    value={values.adminNotes}
                    onChange={(e) => updateField("adminNotes", e.target.value)}
                    placeholder="Internal notes for operations or setup teams..."
                    className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground transition-colors focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Floors, rooms, and beds can be configured further anytime from the
                  Rooms &amp; Beds module.
                </p>
              </fieldset>
            </form>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 border-t border-border bg-surface px-6 py-4">
              <Button variant="outline" size="md" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                form="property-form"
                variant="primary"
                size="md"
              >
                {mode === "create" ? "Save Property" : "Save Changes"}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function PropertyFormModal({
  open,
  mode,
  customers,
  initialCustomerId,
  initialProperty,
  onClose,
  onSubmit,
}: PropertyFormModalProps) {
  if (!open) return null;

  return (
    <PropertyFormDialogBody
      key={`${mode}-${initialProperty?.id ?? "new"}-${initialCustomerId ?? "any"}`}
      mode={mode}
      customers={customers}
      initialCustomerId={initialCustomerId}
      initialProperty={initialProperty}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}
