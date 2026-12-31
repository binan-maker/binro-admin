"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button, Input, Select } from "@/components/ui";
import {
  GENDER_OPTIONS,
  TENANCY_STATUS_OPTIONS,
  isOccupyingStatus,
} from "@/lib";
import type {
  Bed,
  Customer,
  Floor,
  Property,
  Room,
  TenancyStatus,
  Tenant,
  TenantFormInput,
  TenantGender,
} from "@/types";

interface TenantFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  customers: readonly Customer[];
  properties: readonly Property[];
  floors: readonly Floor[];
  rooms: readonly Room[];
  beds: readonly Bed[];
  defaultCustomerId?: string;
  defaultPropertyId?: string;
  initialTenant?: Tenant | null;
  onClose: () => void;
  onSubmit: (input: TenantFormInput) => { ok: boolean; error?: string };
}

function TenantFormBody({
  mode,
  customers,
  properties,
  floors,
  rooms,
  beds,
  defaultCustomerId,
  defaultPropertyId,
  initialTenant,
  onClose,
  onSubmit,
}: Omit<TenantFormModalProps, "open">) {
  const initialCustomerId =
    initialTenant?.accommodation.customerId ??
    defaultCustomerId ??
    customers[0]?.id ??
    "";

  const initialProps = properties.filter(
    (p) => p.customerId === initialCustomerId,
  );
  const initialPropId =
    initialTenant?.accommodation.propertyId ??
    (defaultPropertyId &&
    properties.some((p) => p.id === defaultPropertyId)
      ? defaultPropertyId
      : initialProps[0]?.id ?? "");

  const initialFloors = floors
    .filter((f) => f.propertyId === initialPropId)
    .sort((a, b) => a.floorNumber - b.floorNumber);
  const initialFloorId =
    initialTenant?.accommodation.floorId ?? initialFloors[0]?.id ?? "";

  const initialRooms = rooms
    .filter((r) => r.floorId === initialFloorId)
    .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber));
  const initialRoomId =
    initialTenant?.accommodation.roomId ?? initialRooms[0]?.id ?? "";

  const initialAvailableBeds = beds
    .filter((b) => b.roomId === initialRoomId && b.status === "available")
    .sort((a, b) => a.label.localeCompare(b.label));

  const [customerId, setCustomerId] = useState(initialCustomerId);
  const [propertyId, setPropertyId] = useState(initialPropId);
  const [floorId, setFloorId] = useState(initialFloorId);
  const [roomId, setRoomId] = useState(initialRoomId);
  const [bedId, setBedId] = useState(
    initialTenant?.accommodation.bedId ?? initialAvailableBeds[0]?.id ?? "",
  );

  const [fullName, setFullName] = useState(initialTenant?.fullName ?? "");
  const [phone, setPhone] = useState(initialTenant?.contact.phone ?? "");
  const [altPhone, setAltPhone] = useState(
    initialTenant?.contact.altPhone ?? "",
  );
  const [email, setEmail] = useState(initialTenant?.contact.email ?? "");
  const [gender, setGender] = useState<TenantGender>(
    initialTenant?.gender ?? "prefer_not_to_say",
  );
  const [emergencyContactName, setEmergencyContactName] = useState(
    initialTenant?.contact.emergencyContactName ?? "",
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    initialTenant?.contact.emergencyContactPhone ?? "",
  );
  const [address, setAddress] = useState(initialTenant?.contact.address ?? "");
  const [idType, setIdType] = useState(
    initialTenant?.idType ?? "Government ID (demo)",
  );
  const [idReference, setIdReference] = useState(
    initialTenant?.idReference ?? "",
  );

  const [joiningDate, setJoiningDate] = useState(
    initialTenant?.tenancy.joiningDate ?? new Date().toISOString().slice(0, 10),
  );
  const [monthlyRent, setMonthlyRent] = useState(
    initialTenant ? String(initialTenant.tenancy.monthlyRent) : "8500",
  );
  const [securityDeposit, setSecurityDeposit] = useState(
    initialTenant ? String(initialTenant.tenancy.securityDeposit) : "17000",
  );
  const [status, setStatus] = useState<TenancyStatus>(
    initialTenant?.tenancy.status ?? "active",
  );
  const [expectedMoveOutDate, setExpectedMoveOutDate] = useState(
    initialTenant?.tenancy.expectedMoveOutDate ?? "",
  );
  const [adminNotes, setAdminNotes] = useState(initialTenant?.adminNotes ?? "");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const filteredProperties = properties.filter(
    (p) => p.customerId === customerId,
  );
  const filteredFloors = floors
    .filter((f) => f.propertyId === propertyId)
    .sort((a, b) => a.floorNumber - b.floorNumber);
  const filteredRooms = rooms
    .filter((r) => r.floorId === floorId)
    .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber));
  const availableBeds = beds
    .filter((b) => b.roomId === roomId && b.status === "available")
    .sort((a, b) => a.label.localeCompare(b.label));

  const handleCustomerChange = (nextId: string) => {
    setCustomerId(nextId);
    const nextProp = properties.find((p) => p.customerId === nextId);
    const nextPropId = nextProp?.id ?? "";
    setPropertyId(nextPropId);
    const nextFloor = floors
      .filter((f) => f.propertyId === nextPropId)
      .sort((a, b) => a.floorNumber - b.floorNumber)[0];
    const nextFloorId = nextFloor?.id ?? "";
    setFloorId(nextFloorId);
    const nextRoom = rooms
      .filter((r) => r.floorId === nextFloorId)
      .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber))[0];
    const nextRoomId = nextRoom?.id ?? "";
    setRoomId(nextRoomId);
    const nextBed = beds
      .filter((b) => b.roomId === nextRoomId && b.status === "available")
      .sort((a, b) => a.label.localeCompare(b.label))[0];
    setBedId(nextBed?.id ?? "");
    setError(null);
  };

  const handlePropertyChange = (nextPropId: string) => {
    setPropertyId(nextPropId);
    const nextFloor = floors
      .filter((f) => f.propertyId === nextPropId)
      .sort((a, b) => a.floorNumber - b.floorNumber)[0];
    const nextFloorId = nextFloor?.id ?? "";
    setFloorId(nextFloorId);
    const nextRoom = rooms
      .filter((r) => r.floorId === nextFloorId)
      .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber))[0];
    const nextRoomId = nextRoom?.id ?? "";
    setRoomId(nextRoomId);
    const nextBed = beds
      .filter((b) => b.roomId === nextRoomId && b.status === "available")
      .sort((a, b) => a.label.localeCompare(b.label))[0];
    setBedId(nextBed?.id ?? "");
    setError(null);
  };

  const handleFloorChange = (nextFloorId: string) => {
    setFloorId(nextFloorId);
    const nextRoom = rooms
      .filter((r) => r.floorId === nextFloorId)
      .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber))[0];
    const nextRoomId = nextRoom?.id ?? "";
    setRoomId(nextRoomId);
    const nextBed = beds
      .filter((b) => b.roomId === nextRoomId && b.status === "available")
      .sort((a, b) => a.label.localeCompare(b.label))[0];
    setBedId(nextBed?.id ?? "");
    setError(null);
  };

  const handleRoomChange = (nextRoomId: string) => {
    setRoomId(nextRoomId);
    const nextBed = beds
      .filter((b) => b.roomId === nextRoomId && b.status === "available")
      .sort((a, b) => a.label.localeCompare(b.label))[0];
    setBedId(nextBed?.id ?? "");
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setError(null);

    if (!fullName.trim()) {
      setError("Tenant full name is required.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      setError("Enter a valid phone number with at least 10 digits.");
      return;
    }
    if (mode === "create" && isOccupyingStatus(status) && !bedId) {
      setError(
        "Select an available bed for Active or Notice Period tenants, or choose Upcoming status.",
      );
      return;
    }

    setSubmitting(true);
    const result = onSubmit({
      customerId,
      propertyId,
      floorId,
      roomId,
      bedId,
      fullName,
      phone,
      altPhone,
      email,
      gender,
      emergencyContactName,
      emergencyContactPhone,
      address,
      idType,
      idReference,
      joiningDate,
      monthlyRent,
      securityDeposit,
      status,
      expectedMoveOutDate,
      adminNotes,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? "Unable to save tenant record.");
      return;
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-error-border bg-error-subtle px-3.5 py-2.5 text-xs text-error"
        >
          {error}
        </div>
      ) : null}

      {/* Section A: Accommodation Hierarchy */}
      <div className="space-y-3">
        <div className="border-b border-border pb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Section A — Accommodation Assignment
          </h3>
          {mode === "edit" ? (
            <p className="mt-0.5 text-[11px] text-subtle-foreground">
              Use &ldquo;Move Bed&rdquo; from the tenant profile or table row to change room/bed safely while preserving tenancy history.
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Select
            label="Customer"
            value={customerId}
            disabled={mode === "edit"}
            onChange={(e) => handleCustomerChange(e.target.value)}
            options={customers.map((c) => ({
              value: c.id,
              label: c.businessName,
            }))}
          />
          <Select
            label="Property"
            value={propertyId}
            disabled={mode === "edit"}
            onChange={(e) => handlePropertyChange(e.target.value)}
            options={
              filteredProperties.length > 0
                ? filteredProperties.map((p) => ({ value: p.id, label: p.name }))
                : [{ value: "", label: "No properties" }]
            }
          />
          <Select
            label="Floor"
            value={floorId}
            disabled={mode === "edit"}
            onChange={(e) => handleFloorChange(e.target.value)}
            options={
              filteredFloors.length > 0
                ? filteredFloors.map((f) => ({ value: f.id, label: f.name }))
                : [{ value: "", label: "No floors" }]
            }
          />
          <Select
            label="Room"
            value={roomId}
            disabled={mode === "edit"}
            onChange={(e) => handleRoomChange(e.target.value)}
            options={
              filteredRooms.length > 0
                ? filteredRooms.map((r) => ({
                    value: r.id,
                    label: `Room ${r.roomNumber}`,
                  }))
                : [{ value: "", label: "No rooms" }]
            }
          />
          <div className="sm:col-span-2 lg:col-span-2">
            {mode === "edit" ? (
              <Input
                label="Assigned Bed"
                disabled
                value={
                  initialTenant?.accommodation.bedId
                    ? beds.find((b) => b.id === initialTenant.accommodation.bedId)
                        ?.label ?? initialTenant.accommodation.bedId
                    : "Unassigned"
                }
              />
            ) : (
              <Select
                label="Available Bed"
                value={bedId}
                onChange={(e) => setBedId(e.target.value)}
                options={[
                  { value: "", label: "Unassigned (Upcoming only)" },
                  ...availableBeds.map((b) => ({
                    value: b.id,
                    label: `${b.label} (Available)`,
                  })),
                ]}
                helperText={
                  availableBeds.length === 0
                    ? "No available beds in this room. Select another room or set status to Upcoming."
                    : "Only Available beds can be assigned."
                }
              />
            )}
          </div>
        </div>
      </div>

      {/* Section B: Tenant Information */}
      <div className="space-y-3">
        <h3 className="border-b border-border pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Section B — Tenant Information
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Full Name"
            placeholder="e.g. Rohan Kulkarni"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <Input
            label="Phone Number"
            placeholder="10-digit mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <Input
            label="Alternate Phone"
            placeholder="Optional"
            value={altPhone}
            onChange={(e) => setAltPhone(e.target.value)}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="tenant@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Select
            label="Gender"
            value={gender}
            onChange={(e) => setGender(e.target.value as TenantGender)}
            options={GENDER_OPTIONS}
          />
          <Input
            label="Address / Hometown"
            placeholder="City, State"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <Input
            label="Emergency Contact Name"
            placeholder="Parent / Guardian name"
            value={emergencyContactName}
            onChange={(e) => setEmergencyContactName(e.target.value)}
          />
          <Input
            label="Emergency Contact Phone"
            placeholder="10-digit mobile number"
            value={emergencyContactPhone}
            onChange={(e) => setEmergencyContactPhone(e.target.value)}
          />
          <Input
            label="ID Type (Demo)"
            placeholder="Reference label only"
            value={idType}
            onChange={(e) => setIdType(e.target.value)}
          />
          <Input
            label="ID Reference (No document upload)"
            placeholder="e.g. REF-3041"
            value={idReference}
            onChange={(e) => setIdReference(e.target.value)}
          />
        </div>
      </div>

      {/* Section C: Tenancy Details */}
      <div className="space-y-3">
        <div className="border-b border-border pb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Section C — Tenancy Details
          </h3>
          <p className="mt-0.5 text-[11px] text-subtle-foreground">
            Saving tenant records never generates automatic rent dues or payment ledger entries.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            label="Joining Date"
            type="date"
            value={joiningDate}
            onChange={(e) => setJoiningDate(e.target.value)}
            required
          />
          <Input
            label="Monthly Rent (INR)"
            type="number"
            min={0}
            value={monthlyRent}
            onChange={(e) => setMonthlyRent(e.target.value)}
          />
          <Input
            label="Security Deposit (INR)"
            type="number"
            min={0}
            value={securityDeposit}
            onChange={(e) => setSecurityDeposit(e.target.value)}
          />
          <Select
            label="Tenancy Status"
            value={status}
            disabled={mode === "edit"}
            onChange={(e) => setStatus(e.target.value as TenancyStatus)}
            options={TENANCY_STATUS_OPTIONS.filter((opt) =>
              mode === "edit"
                ? true
                : opt.value !== "moved_out" && opt.value !== "cancelled",
            )}
          />
          <Input
            label="Expected Move-out Date"
            type="date"
            value={expectedMoveOutDate}
            onChange={(e) => setExpectedMoveOutDate(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="tenant-admin-notes"
            className="block text-sm font-medium text-foreground"
          >
            Admin Notes (Optional)
          </label>
          <textarea
            id="tenant-admin-notes"
            rows={2}
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Special requests, corporate stay notes..."
            className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          size="sm"
          type="submit"
          disabled={submitting}
        >
          {mode === "create" ? "Add Tenant" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

export function TenantFormModal(props: TenantFormModalProps) {
  const { open, mode, initialTenant, onClose } = props;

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
      aria-labelledby="tenant-modal-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col rounded-xl border border-border bg-surface shadow-[var(--shadow-popover)]">
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div>
            <h2
              id="tenant-modal-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              {mode === "create"
                ? "Add Tenant"
                : `Edit Tenant — ${initialTenant?.fullName ?? ""}`}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Assign to a valid Customer → Property → Floor → Room → Available Bed hierarchy.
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
        <div className="overflow-y-auto px-6 py-5">
          <TenantFormBody
            key={`${mode}-${initialTenant?.id ?? props.defaultPropertyId ?? "new"}`}
            mode={mode}
            customers={props.customers}
            properties={props.properties}
            floors={props.floors}
            rooms={props.rooms}
            beds={props.beds}
            defaultCustomerId={props.defaultCustomerId}
            defaultPropertyId={props.defaultPropertyId}
            initialTenant={initialTenant}
            onClose={onClose}
            onSubmit={props.onSubmit}
          />
        </div>
      </div>
    </div>
  );
}
