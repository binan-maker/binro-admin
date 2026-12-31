import type { StatusTagVariant } from "@/components/ui";
import type {
  Bed,
  Customer,
  Floor,
  OnboardingChecklistItem,
  OnboardingChecklistKey,
  OnboardingProgress,
  OnboardingRecord,
  OnboardingStage,
  OnboardingStageStatus,
  OnboardingStatus,
  OnboardingSummary,
  OnboardingVerificationChecks,
  Property,
  Room,
  Tenant,
} from "@/types";

export const ONBOARDING_STATUS_LABELS: Record<OnboardingStatus, string> = {
  not_started: "Not Started",
  in_progress: "In Progress",
  awaiting_verification: "Awaiting Verification",
  completed: "Completed",
  on_hold: "On Hold",
  requires_attention: "Requires Attention",
};

export const ONBOARDING_STATUS_VARIANTS: Record<
  OnboardingStatus,
  StatusTagVariant
> = {
  not_started: "neutral",
  in_progress: "brand",
  awaiting_verification: "warning",
  completed: "success",
  on_hold: "neutral",
  requires_attention: "error",
};

export const ONBOARDING_STATUS_OPTIONS = (
  Object.keys(ONBOARDING_STATUS_LABELS) as OnboardingStatus[]
).map((value) => ({
  value,
  label: ONBOARDING_STATUS_LABELS[value],
}));

export const ONBOARDING_STAGE_LABELS: Record<OnboardingStage, string> = {
  customer_setup: "Customer Setup",
  property_setup: "Property Setup",
  rooms_beds_setup: "Rooms & Beds Setup",
  tenant_import: "Tenant Import",
  final_verification: "Final Verification",
};

export const DEFAULT_ONBOARDING_CHECKLIST_DEFS: ReadonlyArray<{
  key: OnboardingChecklistKey;
  label: string;
}> = [
  {
    key: "spreadsheet_received",
    label: "Existing tenant spreadsheet received",
  },
  { key: "property_details_received", label: "Property details received" },
  { key: "room_info_received", label: "Room information received" },
  { key: "bed_config_completed", label: "Bed configuration completed" },
  { key: "tenant_import_completed", label: "Tenant import completed" },
  { key: "customer_setup_verified", label: "Customer setup verified" },
  { key: "follow_up_required", label: "Follow-up required" },
];

export function createDefaultOnboardingChecklist(): OnboardingChecklistItem[] {
  return DEFAULT_ONBOARDING_CHECKLIST_DEFS.map((def) => ({
    key: def.key,
    label: def.label,
    completed: false,
    updatedAt: null,
  }));
}

export interface OnboardingEntityContext {
  customers: readonly Customer[];
  properties: readonly Property[];
  floors: readonly Floor[];
  rooms: readonly Room[];
  beds: readonly Bed[];
  tenants: readonly Tenant[];
}

export function evaluateOnboardingVerificationChecks(
  record: OnboardingRecord,
  ctx: OnboardingEntityContext,
): OnboardingVerificationChecks {
  const customer = ctx.customers.find((c) => c.id === record.customerId);
  const property = record.propertyId
    ? ctx.properties.find(
        (p) => p.id === record.propertyId && p.customerId === record.customerId,
      )
    : undefined;

  const propFloors = property
    ? ctx.floors.filter((f) => f.propertyId === property.id)
    : [];
  const propRooms = property
    ? ctx.rooms.filter((r) => r.propertyId === property.id)
    : [];
  const propBeds = property
    ? ctx.beds.filter((b) => b.propertyId === property.id)
    : [];
  const propTenants = property
    ? ctx.tenants.filter((t) => t.accommodation.propertyId === property.id)
    : [];

  const activeTenantsWithBed = propTenants.filter(
    (t) =>
      (t.tenancy.status === "active" || t.tenancy.status === "notice_period") &&
      Boolean(t.accommodation.bedId),
  );
  const bedMap = new Map(propBeds.map((b) => [b.id, b]));
  const assignedBedsSet = new Set<string>();
  let bedAssignmentsValid = Boolean(property);

  for (const tenant of activeTenantsWithBed) {
    const bedId = tenant.accommodation.bedId;
    if (!bedId) continue;
    const bed = bedMap.get(bedId);
    if (!bed || bed.status !== "occupied" || assignedBedsSet.has(bedId)) {
      bedAssignmentsValid = false;
      break;
    }
    assignedBedsSet.add(bedId);
  }

  const latestSnapshot = record.importSnapshots[0];
  const noCriticalErrors = !latestSnapshot || latestSnapshot.invalidCount === 0;

  return {
    customerExists: Boolean(customer),
    propertyLinked: Boolean(property),
    floorsAndRoomsConfigured: propFloors.length > 0 && propRooms.length > 0,
    bedsConfigured: propBeds.length > 0,
    tenantImportReviewed:
      record.tenantImportReviewed || record.importSnapshots.length > 0,
    bedAssignmentsValid,
    noCriticalErrors,
  };
}

/**
 * Calculates live onboarding progress (20% per stage) strictly from real linked records.
 * Never allows 100% unless all required stages are valid AND final verification is explicitly confirmed.
 */
export function computeOnboardingProgress(
  record: OnboardingRecord,
  ctx: OnboardingEntityContext,
): OnboardingProgress {
  const checks = evaluateOnboardingVerificationChecks(record, ctx);
  const property = record.propertyId
    ? ctx.properties.find(
        (p) => p.id === record.propertyId && p.customerId === record.customerId,
      )
    : undefined;
  const propFloorsCount = property
    ? ctx.floors.filter((f) => f.propertyId === property.id).length
    : 0;
  const propRoomsCount = property
    ? ctx.rooms.filter((r) => r.propertyId === property.id).length
    : 0;
  const propBedsCount = property
    ? ctx.beds.filter((b) => b.propertyId === property.id).length
    : 0;
  const propTenantsCount = property
    ? ctx.tenants.filter((t) => t.accommodation.propertyId === property.id).length
    : 0;

  const customerDone = checks.customerExists;
  const propertyDone = customerDone && checks.propertyLinked;
  const roomsBedsDone =
    propertyDone && checks.floorsAndRoomsConfigured && checks.bedsConfigured;
  const tenantImportDone =
    roomsBedsDone && checks.tenantImportReviewed && checks.noCriticalErrors;

  const isValidForCompletion =
    customerDone &&
    propertyDone &&
    roomsBedsDone &&
    tenantImportDone &&
    checks.bedAssignmentsValid;

  const finalDone = isValidForCompletion && record.verification.confirmed;

  const stages: OnboardingStageStatus[] = [
    {
      key: "customer_setup",
      label: ONBOARDING_STAGE_LABELS.customer_setup,
      weight: 20,
      completed: customerDone,
      valid: checks.customerExists,
      detail: customerDone
        ? `Linked to ${record.customerId}`
        : "Customer record missing",
    },
    {
      key: "property_setup",
      label: ONBOARDING_STAGE_LABELS.property_setup,
      weight: 20,
      completed: propertyDone,
      valid: checks.propertyLinked,
      detail: property
        ? `${property.name} (${property.id})`
        : "No property linked yet",
    },
    {
      key: "rooms_beds_setup",
      label: ONBOARDING_STAGE_LABELS.rooms_beds_setup,
      weight: 20,
      completed: roomsBedsDone,
      valid: checks.floorsAndRoomsConfigured && checks.bedsConfigured,
      detail: property
        ? `${propFloorsCount} floor(s) · ${propRoomsCount} room(s) · ${propBedsCount} bed(s)`
        : "Configure property first",
    },
    {
      key: "tenant_import",
      label: ONBOARDING_STAGE_LABELS.tenant_import,
      weight: 20,
      completed: tenantImportDone,
      valid: checks.tenantImportReviewed && checks.noCriticalErrors,
      detail: !checks.noCriticalErrors
        ? "Unresolved import errors need review"
        : tenantImportDone
          ? `${propTenantsCount} tenant(s) on property · Reviewed`
          : propTenantsCount > 0
            ? `${propTenantsCount} tenant(s) linked · Review required`
            : "Pending tenant import or review",
    },
    {
      key: "final_verification",
      label: ONBOARDING_STAGE_LABELS.final_verification,
      weight: 20,
      completed: finalDone,
      valid: isValidForCompletion,
      detail: finalDone
        ? `Verified${record.verification.confirmedAt ? ` on ${record.verification.confirmedAt}` : ""}`
        : isValidForCompletion
          ? "Ready for explicit admin sign-off"
          : "Complete earlier stages first",
    },
  ];

  const completedStages = stages.filter((s) => s.completed).length;
  const percentage = Math.min(100, completedStages * 20);
  const firstIncomplete = stages.find((s) => !s.completed);
  const currentStage: OnboardingStage = firstIncomplete
    ? firstIncomplete.key
    : "final_verification";

  return {
    percentage,
    completedStages,
    totalStages: stages.length,
    currentStage,
    stages,
    isValidForCompletion,
  };
}

export function computeOnboardingSummary(
  records: readonly OnboardingRecord[],
): OnboardingSummary {
  return {
    total: records.length,
    notStarted: records.filter((r) => r.status === "not_started").length,
    inProgress: records.filter((r) => r.status === "in_progress").length,
    awaitingVerification: records.filter(
      (r) => r.status === "awaiting_verification",
    ).length,
    completed: records.filter((r) => r.status === "completed").length,
    issues: records.filter(
      (r) => r.status === "requires_attention" || r.status === "on_hold",
    ).length,
  };
}
