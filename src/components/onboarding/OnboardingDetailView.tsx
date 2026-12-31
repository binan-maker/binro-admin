"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  MessageSquarePlus,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import {
  Breadcrumbs,
  Button,
  ConfirmDialog,
  EmptyState,
  PageContainer,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  WORKFLOW_ONBOARDING_STATUS_LABELS,
  WORKFLOW_ONBOARDING_STATUS_VARIANTS,
  PROPERTY_TYPE_LABELS,
  computeOnboardingProgress,
  evaluateOnboardingVerificationChecks,
  formatFullAddress,
  formatShortDate,
} from "@/lib";
import { useCustomers } from "@/components/customers";
import type { OnboardingStatus } from "@/types";
import {
  OnboardingProgressBar,
  OnboardingStageTracker,
} from "./OnboardingProgressBar";

export function OnboardingDetailView() {
  const params = useParams<{ id: string }>();
  const onboardingId = decodeURIComponent(params.id ?? "");

  const {
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
    getOnboardingById,
    changeOnboardingStatus,
    toggleOnboardingChecklistItem,
    addOnboardingNote,
    markOnboardingImportReviewed,
    completeOnboardingVerification,
  } = useCustomers();

  const [noteText, setNoteText] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<OnboardingStatus | null>(
    null,
  );
  const [confirmCompleteOpen, setConfirmCompleteOpen] = useState(false);

  const record = getOnboardingById(onboardingId);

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

  if (!record) {
    return (
      <PageContainer className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Onboarding", href: "/onboarding" },
            { label: "Not Found" },
          ]}
        />
        <SurfaceCard className="bg-surface p-0">
          <EmptyState
            icon={ClipboardList}
            title="Onboarding record not found"
            description={`No demo onboarding record matches ID "${onboardingId}". Newly created onboarding workflows reset on full browser reload.`}
            action={
              <Link
                href="/onboarding"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground hover:bg-surface-muted"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Onboarding
              </Link>
            }
          />
        </SurfaceCard>
      </PageContainer>
    );
  }

  const customer = customers.find((c) => c.id === record.customerId);
  const property = record.propertyId
    ? propertyRecords.find((p) => p.id === record.propertyId)
    : undefined;
  const propertyTenants = property
    ? tenants.filter((t) => t.accommodation.propertyId === property.id)
    : [];
  const latestImport = record.importSnapshots[0];
  const progress = computeOnboardingProgress(record, entityCtx);
  const verificationChecks = evaluateOnboardingVerificationChecks(
    record,
    entityCtx,
  );

  const handleAddNote = (event: React.FormEvent) => {
    event.preventDefault();
    setNoteError(null);
    const res = addOnboardingNote(record.id, noteText);
    if (!res.ok) {
      setNoteError(res.error ?? "Unable to add note.");
      return;
    }
    setNoteText("");
  };

  const handleStatusConfirm = () => {
    if (!pendingStatus) return;
    setActionError(null);
    const res = changeOnboardingStatus(record.id, pendingStatus);
    if (!res.ok) {
      setActionError(res.error ?? "Could not change status.");
    }
    setPendingStatus(null);
  };

  const handleVerifyComplete = () => {
    setActionError(null);
    const res = completeOnboardingVerification(record.id);
    if (!res.ok) {
      setActionError(res.error ?? "Verification incomplete.");
    }
  };

  return (
    <PageContainer className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Onboarding", href: "/onboarding" },
            { label: record.id },
          ]}
        />
        <Link
          href="/onboarding"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Onboarding
        </Link>
      </div>

      {/* Header & Lifecycle Actions */}
      <SurfaceCard className="space-y-4 bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {customer?.businessName ?? record.customerId}
              </h1>
              <span className="font-mono text-xs text-muted-foreground">
                {record.id}
              </span>
              <StatusTag variant={WORKFLOW_ONBOARDING_STATUS_VARIANTS[record.status]}>
                {WORKFLOW_ONBOARDING_STATUS_LABELS[record.status]}
              </StatusTag>
            </div>
            <p className="text-xs text-muted-foreground">
              Created {formatShortDate(record.createdAt)} · Last updated{" "}
              {formatShortDate(record.updatedAt)}
              {record.completedAt
                ? ` · Completed ${formatShortDate(record.completedAt)}`
                : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/onboarding/${record.id}/workspace`}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-medium text-brand-foreground hover:bg-brand-hover"
            >
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              {record.status === "not_started"
                ? "Start Onboarding"
                : "Continue Workspace"}
            </Link>

            {record.status === "on_hold" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPendingStatus("in_progress")}
              >
                <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Resume
              </Button>
            ) : record.status !== "completed" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPendingStatus("on_hold")}
              >
                <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Put On Hold
              </Button>
            ) : null}

            {record.status !== "awaiting_verification" &&
            record.status !== "completed" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPendingStatus("awaiting_verification")}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Awaiting Verification
              </Button>
            ) : null}

            {record.status !== "requires_attention" &&
            record.status !== "completed" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPendingStatus("requires_attention")}
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                Requires Attention
              </Button>
            ) : null}

            {record.status !== "completed" ? (
              <Button
                variant="primary"
                size="sm"
                disabled={!progress.isValidForCompletion}
                onClick={() => setConfirmCompleteOpen(true)}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Mark Completed
              </Button>
            ) : null}
          </div>
        </div>

        {actionError ? (
          <div
            role="alert"
            className="rounded-lg border border-error-border bg-error-subtle px-4 py-2.5 text-xs text-error"
          >
            {actionError}
          </div>
        ) : null}
      </SurfaceCard>

      {/* Progress Tracker */}
      <SurfaceCard className="space-y-4 bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            Onboarding Progress ({progress.completedStages}/
            {progress.totalStages} stages)
          </h2>
          <div className="w-44">
            <OnboardingProgressBar percentage={progress.percentage} />
          </div>
        </div>
        <OnboardingStageTracker progress={progress} />
      </SurfaceCard>

      {/* Customer, Property, and Tenant Setup Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SurfaceCard className="flex flex-col justify-between space-y-4 bg-surface p-5">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">
              Customer Information
            </h2>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Owner Name</dt>
                <dd className="font-medium text-foreground">
                  {customer?.ownerName ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Business Name</dt>
                <dd className="text-foreground">
                  {customer?.businessName ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Customer ID</dt>
                <dd className="font-mono text-xs text-foreground">
                  {record.customerId}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Contact</dt>
                <dd className="font-mono text-xs text-muted-foreground">
                  {customer?.email || "—"} · {customer?.phone || "—"}
                </dd>
              </div>
            </dl>
          </div>
          {customer ? (
            <Link
              href={`/customers/${customer.id}`}
              className="inline-flex items-center gap-1 border-t border-border pt-3 text-xs font-medium text-brand hover:opacity-80"
            >
              View Customer
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </SurfaceCard>

        <SurfaceCard className="flex flex-col justify-between space-y-4 bg-surface p-5">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">
              Property Information
            </h2>
            {property ? (
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Property Name</dt>
                  <dd className="font-medium text-foreground">
                    {property.name} ({property.id})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Type</dt>
                  <dd className="text-foreground">
                    {PROPERTY_TYPE_LABELS[property.propertyType]}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Address</dt>
                  <dd className="text-xs text-muted-foreground">
                    {formatFullAddress(property.address)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Structure</dt>
                  <dd className="font-mono text-xs text-foreground">
                    {property.floors} floors · {property.roomCount} rooms ·{" "}
                    {property.totalBeds} beds
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-xs text-muted-foreground">
                No property linked yet. Open the Onboarding Workspace to select
                or register a property.
              </p>
            )}
          </div>
          {property ? (
            <div className="flex flex-wrap gap-3 border-t border-border pt-3">
              <Link
                href={`/properties/${property.id}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:opacity-80"
              >
                View Property
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href={`/rooms-beds?property=${property.id}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Rooms &amp; Beds
              </Link>
            </div>
          ) : null}
        </SurfaceCard>

        <SurfaceCard className="flex flex-col justify-between space-y-4 bg-surface p-5">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">
              Tenant Setup
            </h2>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Expected</dt>
                <dd className="font-mono text-lg font-semibold text-foreground tabular-nums">
                  {record.expectedTenants ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  Imported / Linked
                </dt>
                <dd className="font-mono text-lg font-semibold text-foreground tabular-nums">
                  {propertyTenants.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Failed Rows</dt>
                <dd className="font-mono text-sm font-medium text-error tabular-nums">
                  {latestImport?.invalidCount ?? 0}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  Possible Duplicates
                </dt>
                <dd className="font-mono text-sm font-medium text-warning tabular-nums">
                  {latestImport?.duplicateWarnings ?? 0}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-muted-foreground">
                  Current Occupied Beds
                </dt>
                <dd className="font-mono text-sm font-semibold text-foreground tabular-nums">
                  {property?.occupiedBeds ?? 0} / {property?.totalBeds ?? 0}
                </dd>
              </div>
            </dl>
            <label className="inline-flex items-center gap-2 pt-1 text-xs text-foreground">
              <input
                type="checkbox"
                checked={record.tenantImportReviewed}
                onChange={(e) =>
                  markOnboardingImportReviewed(record.id, e.target.checked)
                }
                className="h-3.5 w-3.5 rounded border-border"
              />
              Tenant import reviewed
            </label>
          </div>
          {property ? (
            <Link
              href={`/tenants?property=${property.id}`}
              className="inline-flex items-center gap-1 border-t border-border pt-3 text-xs font-medium text-brand hover:opacity-80"
            >
              View Imported Tenants
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </SurfaceCard>
      </div>

      {/* Assisted Onboarding Checklist & Internal Notes */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Assisted Checklist */}
        <SurfaceCard className="space-y-4 bg-surface p-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Assisted Onboarding Checklist
            </h2>
            <p className="text-xs text-muted-foreground">
              Track internal operational readiness independently of stage progress.
            </p>
          </div>

          <ul className="divide-y divide-border">
            {record.checklist.map((item) => (
              <li
                key={item.key}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() =>
                      toggleOnboardingChecklistItem(record.id, item.key)
                    }
                    className="h-4 w-4 rounded border-border"
                  />
                  <span
                    className={
                      item.completed ? "text-muted-foreground line-through" : ""
                    }
                  >
                    {item.label}
                  </span>
                </label>
                {item.updatedAt ? (
                  <span className="font-mono text-[11px] text-subtle-foreground">
                    {formatShortDate(item.updatedAt)}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>

          {/* Live Verification Summary */}
          <div className="border-t border-border pt-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Final Verification Checks
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "Customer", ok: verificationChecks.customerExists },
                { label: "Property", ok: verificationChecks.propertyLinked },
                {
                  label: "Floors/Rooms",
                  ok: verificationChecks.floorsAndRoomsConfigured,
                },
                { label: "Beds", ok: verificationChecks.bedsConfigured },
                {
                  label: "Import Reviewed",
                  ok: verificationChecks.tenantImportReviewed,
                },
                {
                  label: "Bed Assignments",
                  ok: verificationChecks.bedAssignmentsValid,
                },
                {
                  label: "No Critical Errors",
                  ok: verificationChecks.noCriticalErrors,
                },
              ].map((check) => (
                <StatusTag
                  key={check.label}
                  variant={check.ok ? "success" : "warning"}
                >
                  {check.label}
                </StatusTag>
              ))}
            </div>
          </div>
        </SurfaceCard>

        {/* Internal Notes */}
        <SurfaceCard className="space-y-4 bg-surface p-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Internal Notes (Admin Only)
            </h2>
            <p className="text-xs text-muted-foreground">
              Internal follow-ups and setup instructions. Never sent or visible
              to customers.
            </p>
          </div>

          <form onSubmit={handleAddNote} className="space-y-2">
            {noteError ? (
              <p className="text-xs text-error" role="alert">
                {noteError}
              </p>
            ) : null}
            <textarea
              rows={2}
              value={noteText}
              onChange={(e) => {
                setNoteText(e.target.value);
                setNoteError(null);
              }}
              placeholder="Record follow-up item, spreadsheet status, or setup instructions..."
              className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
            />
            <div className="flex justify-end">
              <Button type="submit" variant="outline" size="sm">
                <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Internal Note
              </Button>
            </div>
          </form>

          {record.notes.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              No internal notes recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-border border-t border-border">
              {record.notes.map((note) => (
                <li key={note.id} className="space-y-1 py-3">
                  <p className="text-sm leading-relaxed text-foreground">
                    {note.content}
                  </p>
                  <p className="font-mono text-[11px] text-subtle-foreground">
                    {note.author} · {formatShortDate(note.createdAt)} · Internal
                  </p>
                </li>
              ))}
            </ul>
          )}
        </SurfaceCard>
      </div>

      {/* Status Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(pendingStatus)}
        title={`Change status to ${pendingStatus ? WORKFLOW_ONBOARDING_STATUS_LABELS[pendingStatus] : ""}?`}
        description="Changing onboarding status preserves all customer, property, room, bed, and tenant records. Account and subscription statuses remain untouched."
        confirmLabel="Update Status"
        onConfirm={handleStatusConfirm}
        onClose={() => setPendingStatus(null)}
      />

      {/* Explicit Completion Confirmation */}
      <ConfirmDialog
        open={confirmCompleteOpen}
        title="Verify and complete onboarding?"
        description="This confirms final admin verification and marks onboarding Completed (100%). Customer account and subscription status are NOT modified automatically."
        confirmLabel="Mark Completed"
        onConfirm={handleVerifyComplete}
        onClose={() => setConfirmCompleteOpen(false)}
      />
    </PageContainer>
  );
}
