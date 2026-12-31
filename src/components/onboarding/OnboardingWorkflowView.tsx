"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  CheckCircle2,
  DoorOpen,
  Layers,
  Plus,
  Sparkles,
  UserPlus,
} from "lucide-react";
import {
  Breadcrumbs,
  Button,
  ConfirmDialog,
  Input,
  PageContainer,
  SectionHeading,
  Select,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  BED_STATUS_LABELS,
  BED_STATUS_VARIANTS,
  WORKFLOW_ONBOARDING_STATUS_LABELS,
  WORKFLOW_ONBOARDING_STATUS_VARIANTS,
  PROPERTY_STATUS_LABELS,
  PROPERTY_STATUS_VARIANTS,
  PROPERTY_TYPE_LABELS,
  ROOM_TYPE_LABELS,
  computeOnboardingProgress,
  evaluateOnboardingVerificationChecks,
  formatFullAddress,
  getRoomCapacity,
} from "@/lib";
import { CustomerFormModal, useCustomers } from "@/components/customers";
import { PropertyFormModal } from "@/components/properties";
import {
  BedFormModal,
  FloorFormModal,
  RoomFormModal,
} from "@/components/rooms-beds";
import { BulkImportWizard } from "@/components/tenants";
import type { OnboardingStage, Room } from "@/types";
import {
  OnboardingProgressBar,
  OnboardingStageTracker,
} from "./OnboardingProgressBar";

interface OnboardingWorkflowViewProps {
  existingOnboardingId?: string;
}

export function OnboardingWorkflowView({
  existingOnboardingId,
}: OnboardingWorkflowViewProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const presetCustomerFromUrl = searchParams.get("customer") ?? "";

  const {
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
    addCustomer,
    addProperty,
    addFloor,
    addRoom,
    addBed,
    generateBedsForRoom,
    getOnboardingById,
    createOnboarding,
    linkOnboardingCustomer,
    linkOnboardingProperty,
    updateOnboardingExpectedTenants,
    markOnboardingImportReviewed,
    completeOnboardingVerification,
  } = useCustomers();

  const [createdOnboardingId, setCreatedOnboardingId] = useState<string | null>(
    existingOnboardingId ?? null,
  );
  const [activeStage, setActiveStage] =
    useState<OnboardingStage>("customer_setup");
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    presetCustomerFromUrl || customers[0]?.id || "",
  );
  const [expectedTenantsDraft, setExpectedTenantsDraft] = useState("");
  const [initialNoteDraft, setInitialNoteDraft] = useState("");
  const [workflowError, setWorkflowError] = useState<string | null>(null);

  // Reused Stage 4–6 Modals
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [propertyModalOpen, setPropertyModalOpen] = useState(false);
  const [floorModalOpen, setFloorModalOpen] = useState(false);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [bedModalRoom, setBedModalRoom] = useState<Room | null>(null);
  const [confirmCompleteOpen, setConfirmCompleteOpen] = useState(false);

  const onboarding = createdOnboardingId
    ? getOnboardingById(createdOnboardingId)
    : undefined;

  const effectiveCustomerId = onboarding?.customerId ?? selectedCustomerId;
  const customer = customers.find((c) => c.id === effectiveCustomerId);
  const customerProperties = propertyRecords.filter(
    (p) => p.customerId === effectiveCustomerId,
  );
  const effectiveProperty = onboarding?.propertyId
    ? propertyRecords.find((p) => p.id === onboarding.propertyId)
    : undefined;

  const propertyFloors = useMemo(
    () =>
      effectiveProperty
        ? floors
            .filter((f) => f.propertyId === effectiveProperty.id)
            .sort((a, b) => a.floorNumber - b.floorNumber)
        : [],
    [effectiveProperty, floors],
  );
  const propertyRooms = useMemo(
    () =>
      effectiveProperty
        ? rooms
            .filter((r) => r.propertyId === effectiveProperty.id)
            .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber))
        : [],
    [effectiveProperty, rooms],
  );
  const propertyBeds = useMemo(
    () =>
      effectiveProperty
        ? beds.filter((b) => b.propertyId === effectiveProperty.id)
        : [],
    [effectiveProperty, beds],
  );
  const availableBedsCount = propertyBeds.filter(
    (b) => b.status === "available",
  ).length;
  const propertyTenants = useMemo(
    () =>
      effectiveProperty
        ? tenants.filter(
            (t) => t.accommodation.propertyId === effectiveProperty.id,
          )
        : [],
    [effectiveProperty, tenants],
  );

  const entityCtx = useMemo(
    () => ({
      customers,
      properties: propertyRecords,
      floors,
      rooms,
      beds,
      tenants,
    }),
    [customers, propertyRecords, floors, rooms, beds, tenants],
  );

  const progress = onboarding
    ? computeOnboardingProgress(onboarding, entityCtx)
    : null;
  const verificationChecks = onboarding
    ? evaluateOnboardingVerificationChecks(onboarding, entityCtx)
    : null;

  const handleCreateOrConfirmCustomer = () => {
    setWorkflowError(null);
    if (!effectiveCustomerId) {
      setWorkflowError("Select an existing customer or create a new one first.");
      return;
    }

    if (!onboarding) {
      const parsedExpected = Number.parseInt(expectedTenantsDraft, 10);
      const res = createOnboarding({
        customerId: effectiveCustomerId,
        propertyId: null,
        expectedTenants: Number.isFinite(parsedExpected)
          ? parsedExpected
          : null,
        initialNote: initialNoteDraft,
      });
      if (!res.ok || !res.data) {
        setWorkflowError(res.error ?? "Could not start onboarding.");
        return;
      }
      setCreatedOnboardingId(res.data.id);
    } else if (onboarding.customerId !== effectiveCustomerId) {
      const res = linkOnboardingCustomer(onboarding.id, effectiveCustomerId);
      if (!res.ok) {
        setWorkflowError(res.error ?? "Could not update customer.");
        return;
      }
    }

    setActiveStage("property_setup");
  };

  const handleLinkProperty = (propertyId: string) => {
    setWorkflowError(null);
    if (!onboarding) return;
    const res = linkOnboardingProperty(onboarding.id, propertyId || null);
    if (!res.ok) {
      setWorkflowError(res.error ?? "Could not link property.");
    }
  };

  const handleConfirmCompletion = () => {
    if (!onboarding) return;
    setWorkflowError(null);
    const res = completeOnboardingVerification(onboarding.id);
    if (!res.ok) {
      setWorkflowError(res.error ?? "Verification checks are incomplete.");
      return;
    }
    router.push(`/onboarding/${onboarding.id}`);
  };

  const latestSnapshot = onboarding?.importSnapshots[0];

  return (
    <PageContainer className="space-y-6">
      <div className="space-y-3">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Onboarding", href: "/onboarding" },
            { label: onboarding ? onboarding.id : "New Onboarding" },
          ]}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title={
              onboarding
                ? `Onboarding Workspace — ${onboarding.id}`
                : "New Customer Onboarding"
            }
            description="Coordinate customer account setup, property registration, rooms/beds, Excel/CSV tenant import, and final verification in one guided workflow."
          />
          <div className="flex flex-wrap items-center gap-2">
            {onboarding ? (
              <StatusTag variant={WORKFLOW_ONBOARDING_STATUS_VARIANTS[onboarding.status]}>
                {WORKFLOW_ONBOARDING_STATUS_LABELS[onboarding.status]}
              </StatusTag>
            ) : null}
            <Link
              href={onboarding ? `/onboarding/${onboarding.id}` : "/onboarding"}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-muted"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {onboarding ? "View Summary" : "Back to Onboarding"}
            </Link>
          </div>
        </div>
      </div>

      {/* Live Progress Overview */}
      {progress ? (
        <SurfaceCard className="space-y-4 bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Live Progress ({progress.completedStages}/{progress.totalStages}{" "}
              stages completed)
            </span>
            <div className="w-44">
              <OnboardingProgressBar percentage={progress.percentage} />
            </div>
          </div>
          <OnboardingStageTracker
            progress={progress}
            activeStage={activeStage}
            onSelectStage={(stage) => {
              if (stage === "customer_setup" || onboarding) {
                setActiveStage(stage);
              }
            }}
          />
        </SurfaceCard>
      ) : (
        <SurfaceCard className="bg-surface p-4 text-xs text-muted-foreground">
          Step 1 of 5 — Select an existing customer or create a new customer
          record to initialize the onboarding workflow.
        </SurfaceCard>
      )}

      {workflowError ? (
        <div
          role="alert"
          className="rounded-lg border border-error-border bg-error-subtle px-4 py-3 text-xs text-error"
        >
          {workflowError}
        </div>
      ) : null}

      {/* Step 1: Customer Setup */}
      {activeStage === "customer_setup" ? (
        <SurfaceCard className="space-y-5 bg-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Step 1: Customer Information
              </h2>
              <p className="text-xs text-muted-foreground">
                Link this onboarding to an existing registered customer or
                create a new customer using the shared Stage 4 form.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCustomerModalOpen(true)}
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Create New Customer
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Select Customer"
              value={effectiveCustomerId}
              disabled={Boolean(existingOnboardingId)}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              options={customers.map((c) => ({
                value: c.id,
                label: `${c.ownerName} — ${c.businessName} (${c.id})`,
              }))}
            />
            <Input
              label="Expected Total Tenants (Optional)"
              type="number"
              min={0}
              placeholder="e.g. 120"
              value={
                onboarding?.expectedTenants != null
                  ? String(onboarding.expectedTenants)
                  : expectedTenantsDraft
              }
              onChange={(e) => {
                setExpectedTenantsDraft(e.target.value);
                if (onboarding) {
                  const num = Number.parseInt(e.target.value, 10);
                  updateOnboardingExpectedTenants(
                    onboarding.id,
                    Number.isFinite(num) ? num : null,
                  );
                }
              }}
            />
          </div>

          {!onboarding ? (
            <div className="space-y-1.5">
              <label
                htmlFor="onb-initial-note"
                className="block text-sm font-medium text-foreground"
              >
                Internal Setup Note (Optional)
              </label>
              <textarea
                id="onb-initial-note"
                rows={2}
                value={initialNoteDraft}
                onChange={(e) => setInitialNoteDraft(e.target.value)}
                placeholder="e.g. Owner sent 4-floor layout; expects 120 tenants imported from Excel..."
                className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
              />
            </div>
          ) : null}

          {customer ? (
            <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Selected Customer Profile
                </h3>
                <Link
                  href={`/customers/${customer.id}`}
                  className="text-xs font-medium text-brand hover:underline"
                >
                  Open Customer Record
                </Link>
              </div>
              <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-xs text-muted-foreground">Owner Name</dt>
                  <dd className="font-medium text-foreground">
                    {customer.ownerName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Business Name</dt>
                  <dd className="text-foreground">{customer.businessName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Email / Phone</dt>
                  <dd className="font-mono text-xs text-foreground">
                    {customer.email || "—"} · {customer.phone || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Location</dt>
                  <dd className="text-foreground">
                    {customer.city}, {customer.state}
                  </dd>
                </div>
              </dl>
            </div>
          ) : null}

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              variant="primary"
              size="sm"
              onClick={handleCreateOrConfirmCustomer}
            >
              {onboarding ? "Continue to Property Setup" : "Start Onboarding"}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </SurfaceCard>
      ) : null}

      {/* Step 2: Property Setup */}
      {activeStage === "property_setup" && onboarding ? (
        <SurfaceCard className="space-y-5 bg-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Step 2: Property Setup
              </h2>
              <p className="text-xs text-muted-foreground">
                Select an existing property under{" "}
                <strong className="text-foreground">
                  {customer?.businessName}
                </strong>{" "}
                or register a new one using the shared Stage 5 form.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPropertyModalOpen(true)}
            >
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              Add New Property
            </Button>
          </div>

          <Select
            label="Linked Property"
            value={onboarding.propertyId ?? ""}
            onChange={(e) => handleLinkProperty(e.target.value)}
            options={[
              { value: "", label: "— Select a property —" },
              ...customerProperties.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.id}) · ${PROPERTY_STATUS_LABELS[p.status]}`,
              })),
            ]}
            helperText={
              customerProperties.length === 0
                ? "This customer has no properties yet. Click Add New Property above."
                : "Every property belongs to the selected customer."
            }
          />

          {effectiveProperty ? (
            <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {effectiveProperty.name}
                  </h3>
                  <StatusTag
                    variant={PROPERTY_STATUS_VARIANTS[effectiveProperty.status]}
                  >
                    {PROPERTY_STATUS_LABELS[effectiveProperty.status]}
                  </StatusTag>
                </div>
                <Link
                  href={`/properties/${effectiveProperty.id}`}
                  className="text-xs font-medium text-brand hover:underline"
                >
                  Open Property Details
                </Link>
              </div>
              <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-muted-foreground">Type</dt>
                  <dd className="text-foreground">
                    {PROPERTY_TYPE_LABELS[effectiveProperty.propertyType]}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Address</dt>
                  <dd className="text-xs text-foreground">
                    {formatFullAddress(effectiveProperty.address)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Current Structure
                  </dt>
                  <dd className="font-mono text-xs text-foreground">
                    {effectiveProperty.floors} floors ·{" "}
                    {effectiveProperty.roomCount} rooms ·{" "}
                    {effectiveProperty.totalBeds} beds
                  </dd>
                </div>
              </dl>
            </div>
          ) : null}

          <div className="flex items-center justify-between border-t border-border pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveStage("customer_setup")}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!effectiveProperty}
              onClick={() => setActiveStage("rooms_beds_setup")}
            >
              Continue to Rooms &amp; Beds
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </SurfaceCard>
      ) : null}

      {/* Step 3: Rooms & Beds Setup (Reusing Stage 6 Modals & Generators) */}
      {activeStage === "rooms_beds_setup" && onboarding ? (
        <SurfaceCard className="space-y-5 bg-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Step 3: Rooms &amp; Beds Setup
              </h2>
              <p className="text-xs text-muted-foreground">
                Configure floors, rooms, and beds directly for{" "}
                <strong className="text-foreground">
                  {effectiveProperty?.name ?? "selected property"}
                </strong>{" "}
                using the shared Stage 6 engine.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!effectiveProperty}
                onClick={() => setFloorModalOpen(true)}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Add Floor
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!effectiveProperty || propertyFloors.length === 0}
                onClick={() => setRoomModalOpen(true)}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Room
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Total Floors", value: propertyFloors.length, icon: Layers },
              { label: "Total Rooms", value: propertyRooms.length, icon: DoorOpen },
              { label: "Total Beds", value: propertyBeds.length, icon: BedDouble },
              {
                label: "Available Beds",
                value: availableBedsCount,
                icon: CheckCircle2,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">
                      {item.label}
                    </span>
                    <Icon
                      className="h-3.5 w-3.5 text-subtle-foreground"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 font-mono text-2xl font-semibold text-foreground tabular-nums">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>

          {propertyRooms.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
              No rooms configured yet. Add a floor and at least one room to
              proceed with beds and tenant import.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {propertyRooms.map((room) => {
                const roomBeds = propertyBeds.filter((b) => b.roomId === room.id);
                const cap = getRoomCapacity(room, propertyBeds);
                const floor = propertyFloors.find((f) => f.id === room.floorId);

                return (
                  <div
                    key={room.id}
                    className="rounded-xl border border-border bg-surface p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          Room {room.roomNumber}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {floor?.name ?? "—"} · {ROOM_TYPE_LABELS[room.roomType]}{" "}
                          · {roomBeds.length}/{cap.maxBeds} beds
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {cap.remainingSlots > 0 ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => generateBedsForRoom(room.id)}
                          >
                            <Sparkles
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            Generate {cap.remainingSlots}
                          </Button>
                        ) : null}
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={cap.remainingSlots <= 0}
                          onClick={() => setBedModalRoom(room)}
                        >
                          + Bed
                        </Button>
                      </div>
                    </div>
                    {roomBeds.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {roomBeds.map((bed) => (
                          <StatusTag
                            key={bed.id}
                            variant={BED_STATUS_VARIANTS[bed.status]}
                          >
                            {bed.label} · {BED_STATUS_LABELS[bed.status]}
                          </StatusTag>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-border pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveStage("property_setup")}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              {effectiveProperty ? (
                <Link
                  href={`/rooms-beds?property=${effectiveProperty.id}`}
                  className="text-xs font-medium text-brand hover:underline"
                >
                  Open full Rooms &amp; Beds
                </Link>
              ) : null}
              <Button
                variant="primary"
                size="sm"
                onClick={() => setActiveStage("tenant_import")}
              >
                Continue to Tenant Import
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </SurfaceCard>
      ) : null}

      {/* Step 4: Tenant Import (Reusing Stage 7 BulkImportWizard directly) */}
      {activeStage === "tenant_import" && onboarding ? (
        <div className="space-y-4">
          <SurfaceCard className="space-y-4 bg-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Step 4: Tenant Import
                </h2>
                <p className="text-xs text-muted-foreground">
                  Uses the exact Stage 7 Excel/CSV Bulk Import wizard scoped to{" "}
                  <strong className="text-foreground">
                    {effectiveProperty?.name ?? "selected property"}
                  </strong>
                  . Importing tenants never auto-completes onboarding.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={onboarding.tenantImportReviewed}
                  onChange={(e) =>
                    markOnboardingImportReviewed(onboarding.id, e.target.checked)
                  }
                  className="h-4 w-4 rounded border-border"
                />
                Tenant import reviewed / ready for verification
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { label: "Total Rows", value: latestSnapshot?.totalRows ?? 0 },
                {
                  label: "Imported (Property)",
                  value: propertyTenants.length,
                },
                {
                  label: "Invalid Rows",
                  value: latestSnapshot?.invalidCount ?? 0,
                },
                {
                  label: "Duplicate Warnings",
                  value: latestSnapshot?.duplicateWarnings ?? 0,
                },
                { label: "Available Beds", value: availableBedsCount },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-border bg-surface-muted/40 p-3"
                >
                  <p className="text-[11px] text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-0.5 font-mono text-lg font-semibold text-foreground tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </SurfaceCard>

          {effectiveProperty ? (
            <BulkImportWizard
              key={`onb-imp-${onboarding.id}-${effectiveProperty.id}`}
              presetCustomerId={effectiveCustomerId}
              presetPropertyId={effectiveProperty.id}
              onboardingId={onboarding.id}
              embedded
            />
          ) : (
            <SurfaceCard className="bg-surface p-6 text-center text-xs text-muted-foreground">
              Link a property in Step 2 before importing tenants.
            </SurfaceCard>
          )}

          <SurfaceCard className="flex items-center justify-between bg-surface p-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveStage("rooms_beds_setup")}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Rooms &amp; Beds
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setActiveStage("final_verification")}
            >
              Continue to Final Verification
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </SurfaceCard>
        </div>
      ) : null}

      {/* Step 5: Final Verification */}
      {activeStage === "final_verification" &&
      onboarding &&
      verificationChecks &&
      progress ? (
        <SurfaceCard className="space-y-5 bg-surface p-6">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Step 5: Final Verification &amp; Completion
            </h2>
            <p className="text-xs text-muted-foreground">
              All checks are evaluated against live Customer, Property, Floor,
              Room, Bed, and Tenant records. Onboarding only reaches 100% after
              explicit admin confirmation.
            </p>
          </div>

          <ul className="divide-y divide-border rounded-xl border border-border">
            {[
              {
                label: "Customer record exists in shared store",
                ok: verificationChecks.customerExists,
              },
              {
                label: "Property is linked to this customer",
                ok: verificationChecks.propertyLinked,
              },
              {
                label: "Floors and rooms are configured",
                ok: verificationChecks.floorsAndRoomsConfigured,
              },
              {
                label: "Beds are configured for property rooms",
                ok: verificationChecks.bedsConfigured,
              },
              {
                label: "Tenant import has been reviewed",
                ok: verificationChecks.tenantImportReviewed,
              },
              {
                label: "Tenant-bed assignments are valid (no double occupancy)",
                ok: verificationChecks.bedAssignmentsValid,
              },
              {
                label: "No unresolved critical import errors remain",
                ok: verificationChecks.noCriticalErrors,
              },
            ].map((item) => (
              <li
                key={item.label}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <span className="text-foreground">{item.label}</span>
                <StatusTag variant={item.ok ? "success" : "warning"}>
                  {item.ok ? "Verified" : "Action Needed"}
                </StatusTag>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveStage("tenant_import")}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Tenant Import
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!progress.isValidForCompletion}
              onClick={() => setConfirmCompleteOpen(true)}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Confirm &amp; Mark Completed
            </Button>
          </div>
        </SurfaceCard>
      ) : null}

      {/* Reused Modals from Stages 4, 5, and 6 */}
      <CustomerFormModal
        open={customerModalOpen}
        mode="create"
        onClose={() => setCustomerModalOpen(false)}
        onSubmit={(input) => {
          const res = addCustomer(input);
          if (res.ok && res.data) {
            setSelectedCustomerId(res.data.id);
          }
          return res;
        }}
      />

      {effectiveCustomerId ? (
        <PropertyFormModal
          open={propertyModalOpen}
          mode="create"
          customers={customers}
          initialCustomerId={effectiveCustomerId}
          onClose={() => setPropertyModalOpen(false)}
          onSubmit={(input) => {
            const res = addProperty(input);
            if (res.ok && res.data && onboarding) {
              linkOnboardingProperty(onboarding.id, res.data.id);
            }
            return res;
          }}
        />
      ) : null}

      {effectiveProperty ? (
        <>
          <FloorFormModal
            open={floorModalOpen}
            mode="create"
            customers={customers}
            properties={propertyRecords}
            defaultCustomerId={effectiveCustomerId}
            defaultPropertyId={effectiveProperty.id}
            onClose={() => setFloorModalOpen(false)}
            onSubmit={addFloor}
          />
          <RoomFormModal
            open={roomModalOpen}
            mode="create"
            customers={customers}
            properties={propertyRecords}
            floors={floors}
            defaultCustomerId={effectiveCustomerId}
            defaultPropertyId={effectiveProperty.id}
            defaultFloorId={propertyFloors[0]?.id}
            onClose={() => setRoomModalOpen(false)}
            onSubmit={addRoom}
          />
        </>
      ) : null}

      <BedFormModal
        open={Boolean(bedModalRoom)}
        mode="create"
        roomNumber={bedModalRoom?.roomNumber ?? ""}
        onClose={() => setBedModalRoom(null)}
        onSubmit={(input) =>
          bedModalRoom
            ? addBed(bedModalRoom.id, input)
            : { ok: false, error: "Select a room." }
        }
      />

      <ConfirmDialog
        open={confirmCompleteOpen}
        title="Confirm onboarding completion?"
        description="This marks onboarding as Completed (100%). The customer's account status and subscription status are NOT changed automatically."
        confirmLabel="Mark Completed"
        onConfirm={handleConfirmCompletion}
        onClose={() => setConfirmCompleteOpen(false)}
      />
    </PageContainer>
  );
}
