"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button, Input, Select } from "@/components/ui";
import { BUSINESS_TYPE_OPTIONS, ONBOARDING_OPTIONS } from "@/lib";
import type {
  Customer,
  CustomerBusinessType,
  CustomerFormInput,
  CustomerOnboardingStatus,
} from "@/types";

interface CustomerFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  initialCustomer?: Customer;
  onClose: () => void;
  onSubmit: (input: CustomerFormInput) => { ok: boolean; error?: string };
}

type FieldErrors = Partial<Record<keyof CustomerFormInput | "form", string>>;

function buildInitialValues(customer?: Customer): CustomerFormInput {
  return {
    ownerName: customer?.ownerName ?? "",
    email: customer?.email ?? "",
    phone: customer?.phone ?? "",
    altPhone: customer?.altPhone ?? "",
    businessName: customer?.businessName ?? "",
    businessType: customer?.businessType ?? "individual_owner",
    businessAddress: customer?.businessAddress ?? "",
    city: customer?.city ?? "",
    state: customer?.state ?? "",
    pinCode: customer?.pinCode ?? "",
    adminNotes: customer?.adminNotes ?? "",
    onboardingStatus: customer?.onboardingStatus ?? "pending",
  };
}

function validate(values: CustomerFormInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.ownerName.trim()) {
    errors.ownerName = "Owner full name is required.";
  } else if (values.ownerName.trim().length < 2) {
    errors.ownerName = "Enter at least 2 characters for owner name.";
  }

  if (values.email.trim()) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(values.email.trim())) {
      errors.email = "Enter a valid email address.";
    }
  }

  if (values.phone.trim()) {
    const digits = values.phone.replace(/\D/g, "");
    if (digits.length < 10) {
      errors.phone = "Enter a valid 10-digit phone number.";
    }
  }

  if (values.altPhone.trim()) {
    const digits = values.altPhone.replace(/\D/g, "");
    if (digits.length < 10) {
      errors.altPhone = "Enter a valid 10-digit alternative phone number.";
    }
  }

  if (values.pinCode.trim()) {
    const pinDigits = values.pinCode.replace(/\D/g, "");
    if (pinDigits.length !== 6) {
      errors.pinCode = "PIN code must be 6 digits.";
    }
  }

  return errors;
}

function CustomerFormDialogBody({
  mode,
  initialCustomer,
  onClose,
  onSubmit,
}: Omit<CustomerFormModalProps, "open">) {
  const [values, setValues] = useState<CustomerFormInput>(() =>
    buildInitialValues(initialCustomer),
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const updateField = <K extends keyof CustomerFormInput>(
    field: K,
    value: CustomerFormInput[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const result = onSubmit(values);
    if (!result.ok) {
      setErrors({ form: result.error ?? "Could not save customer." });
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-form-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-popover)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div>
            <h2
              id="customer-form-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              {mode === "create" ? "Add Customer" : "Edit Customer"}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {mode === "create"
                ? "Register a PG owner or business in the demo directory. Fields marked * are required."
                : `Update profile details for ${initialCustomer?.id}. Account status and subscriptions are managed separately.`}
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

        {/* Scrollable form body */}
        <form
          id="customer-form"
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

          {/* Owner information */}
          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Owner Information
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label="Owner Full Name *"
                  value={values.ownerName}
                  onChange={(e) => updateField("ownerName", e.target.value)}
                  placeholder="e.g. Rajesh Nair"
                  error={errors.ownerName}
                  required
                />
              </div>
              <Input
                label="Email Address"
                type="email"
                value={values.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="owner@example.com"
                error={errors.email}
              />
              <Input
                label="Phone Number"
                type="tel"
                value={values.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="9845012345"
                error={errors.phone}
              />
              <Input
                label="Alternative Phone Number (Optional)"
                type="tel"
                value={values.altPhone}
                onChange={(e) => updateField("altPhone", e.target.value)}
                placeholder="Optional backup contact"
                error={errors.altPhone}
              />
            </div>
          </fieldset>

          {/* Business information */}
          <fieldset className="space-y-4 border-t border-border pt-5">
            <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Business Information
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Business Name"
                value={values.businessName}
                onChange={(e) => updateField("businessName", e.target.value)}
                placeholder="e.g. Sunrise Living PGs"
              />
              <Select
                label="Business Type"
                value={values.businessType}
                options={BUSINESS_TYPE_OPTIONS}
                onChange={(e) =>
                  updateField(
                    "businessType",
                    e.target.value as CustomerBusinessType,
                  )
                }
              />
              <div className="sm:col-span-2">
                <Input
                  label="Business Address"
                  value={values.businessAddress}
                  onChange={(e) =>
                    updateField("businessAddress", e.target.value)
                  }
                  placeholder="Street, building, or locality"
                />
              </div>
              <Input
                label="City"
                value={values.city}
                onChange={(e) => updateField("city", e.target.value)}
                placeholder="e.g. Bengaluru"
              />
              <Input
                label="State"
                value={values.state}
                onChange={(e) => updateField("state", e.target.value)}
                placeholder="e.g. Karnataka"
              />
              <Input
                label="PIN Code"
                inputMode="numeric"
                maxLength={6}
                value={values.pinCode}
                onChange={(e) => updateField("pinCode", e.target.value)}
                placeholder="560038"
                error={errors.pinCode}
              />
            </div>
          </fieldset>

          {/* Internal information */}
          <fieldset className="space-y-4 border-t border-border pt-5">
            <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Internal Information
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Onboarding Status"
                value={values.onboardingStatus}
                options={ONBOARDING_OPTIONS}
                onChange={(e) =>
                  updateField(
                    "onboardingStatus",
                    e.target.value as CustomerOnboardingStatus,
                  )
                }
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="customer-admin-notes"
                className="block text-sm font-medium text-foreground"
              >
                Admin Notes (Optional)
              </label>
              <textarea
                id="customer-admin-notes"
                rows={3}
                value={values.adminNotes}
                onChange={(e) => updateField("adminNotes", e.target.value)}
                placeholder="Internal context for onboarding, billing, or follow-ups..."
                className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground transition-colors focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
              />
            </div>
          </fieldset>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-border bg-surface px-6 py-4">
          <Button variant="outline" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="customer-form" variant="primary" size="md">
            {mode === "create" ? "Save Customer" : "Save Changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function CustomerFormModal({
  open,
  mode,
  initialCustomer,
  onClose,
  onSubmit,
}: CustomerFormModalProps) {
  if (!open) return null;

  return (
    <CustomerFormDialogBody
      key={`${mode}-${initialCustomer?.id ?? "new"}`}
      mode={mode}
      initialCustomer={initialCustomer}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}
