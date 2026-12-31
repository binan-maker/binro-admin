import type { OnboardingChecklistItem, OnboardingRecord } from "@/types";

function makeChecklist(
  completedKeys: readonly string[],
  date: string,
): OnboardingChecklistItem[] {
  const defs: ReadonlyArray<{
    key: OnboardingChecklistItem["key"];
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

  const completed = new Set(completedKeys);
  return defs.map((def) => ({
    key: def.key,
    label: def.label,
    completed: completed.has(def.key),
    updatedAt: completed.has(def.key) ? date : null,
  }));
}

/**
 * STAGE 8 DEMO ONBOARDING WORKFLOW RECORDS.
 * References real customer IDs (CUST-1001..CUST-1012) and property IDs (PROP-201..PROP-215)
 * with zero duplicated customer, property, room, bed, or tenant datasets.
 */
export const INITIAL_DEMO_ONBOARDING_RECORDS: readonly OnboardingRecord[] = [
  {
    id: "ONB-101",
    customerId: "CUST-1001",
    propertyId: "PROP-201",
    expectedTenants: 12,
    status: "completed",
    tenantImportReviewed: true,
    importSnapshots: [
      {
        jobId: "IMP-SEED-101",
        fileName: "abc-boys-pg-roster.xlsx",
        totalRows: 12,
        importedCount: 12,
        invalidCount: 0,
        duplicateWarnings: 0,
        reviewedAt: "2026-02-14",
      },
    ],
    checklist: makeChecklist(
      [
        "spreadsheet_received",
        "property_details_received",
        "room_info_received",
        "bed_config_completed",
        "tenant_import_completed",
        "customer_setup_verified",
      ],
      "2026-02-15",
    ),
    notes: [
      {
        id: "ONOTE-101-1",
        onboardingId: "ONB-101",
        content:
          "Owner supplied verified floor plan and Excel roster. All room and bed labels reviewed before sign-off.",
        author: "BinRo Operator",
        createdAt: "2026-02-15",
      },
    ],
    verification: {
      confirmed: true,
      confirmedAt: "2026-02-15",
      confirmedBy: "BinRo Operator",
      checks: {
        customerExists: true,
        propertyLinked: true,
        floorsAndRoomsConfigured: true,
        bedsConfigured: true,
        tenantImportReviewed: true,
        bedAssignmentsValid: true,
        noCriticalErrors: true,
      },
    },
    createdAt: "2026-02-10",
    updatedAt: "2026-02-15",
    completedAt: "2026-02-15",
  },
  {
    id: "ONB-102",
    customerId: "CUST-1002",
    propertyId: "PROP-202",
    expectedTenants: 10,
    status: "awaiting_verification",
    tenantImportReviewed: true,
    importSnapshots: [
      {
        jobId: "IMP-SEED-102",
        fileName: "sunrise-girls-pg-mar26.csv",
        totalRows: 10,
        importedCount: 9,
        invalidCount: 0,
        duplicateWarnings: 1,
        reviewedAt: "2026-03-08",
      },
    ],
    checklist: makeChecklist(
      [
        "spreadsheet_received",
        "property_details_received",
        "room_info_received",
        "bed_config_completed",
        "tenant_import_completed",
      ],
      "2026-03-08",
    ),
    notes: [
      {
        id: "ONOTE-102-1",
        onboardingId: "ONB-102",
        content:
          "All rooms and beds configured. Ready for final operator verification call before marking completed.",
        author: "BinRo Operator",
        createdAt: "2026-03-08",
      },
    ],
    verification: {
      confirmed: false,
      confirmedAt: null,
      confirmedBy: null,
      checks: {
        customerExists: true,
        propertyLinked: true,
        floorsAndRoomsConfigured: true,
        bedsConfigured: true,
        tenantImportReviewed: true,
        bedAssignmentsValid: true,
        noCriticalErrors: true,
      },
    },
    createdAt: "2026-03-02",
    updatedAt: "2026-03-08",
    completedAt: null,
  },
  {
    id: "ONB-103",
    customerId: "CUST-1005",
    propertyId: "PROP-207",
    expectedTenants: 18,
    status: "in_progress",
    tenantImportReviewed: false,
    importSnapshots: [],
    checklist: makeChecklist(
      [
        "spreadsheet_received",
        "property_details_received",
        "room_info_received",
        "bed_config_completed",
      ],
      "2026-03-11",
    ),
    notes: [
      {
        id: "ONOTE-103-1",
        onboardingId: "ONB-103",
        content:
          "Floors, rooms, and beds are ready. Pending bulk Excel import once owner confirms room 102 joining dates.",
        author: "BinRo Operator",
        createdAt: "2026-03-11",
      },
    ],
    verification: {
      confirmed: false,
      confirmedAt: null,
      confirmedBy: null,
      checks: {
        customerExists: true,
        propertyLinked: true,
        floorsAndRoomsConfigured: true,
        bedsConfigured: true,
        tenantImportReviewed: false,
        bedAssignmentsValid: true,
        noCriticalErrors: true,
      },
    },
    createdAt: "2026-03-06",
    updatedAt: "2026-03-11",
    completedAt: null,
  },
  {
    id: "ONB-104",
    customerId: "CUST-1007",
    propertyId: "PROP-211",
    expectedTenants: 14,
    status: "requires_attention",
    tenantImportReviewed: false,
    importSnapshots: [
      {
        jobId: "IMP-SEED-104",
        fileName: "oakwood-residency-draft.xlsx",
        totalRows: 14,
        importedCount: 0,
        invalidCount: 3,
        duplicateWarnings: 2,
        reviewedAt: "2026-03-09",
      },
    ],
    checklist: makeChecklist(
      [
        "spreadsheet_received",
        "property_details_received",
        "room_info_received",
        "follow_up_required",
      ],
      "2026-03-09",
    ),
    notes: [
      {
        id: "ONOTE-104-1",
        onboardingId: "ONB-104",
        content:
          "Draft tenant sheet contained 3 invalid joining dates and 2 possible duplicate names. Awaiting corrected file from owner.",
        author: "BinRo Operator",
        createdAt: "2026-03-09",
      },
    ],
    verification: {
      confirmed: false,
      confirmedAt: null,
      confirmedBy: null,
      checks: {
        customerExists: true,
        propertyLinked: true,
        floorsAndRoomsConfigured: true,
        bedsConfigured: true,
        tenantImportReviewed: false,
        bedAssignmentsValid: true,
        noCriticalErrors: false,
      },
    },
    createdAt: "2026-03-04",
    updatedAt: "2026-03-09",
    completedAt: null,
  },
  {
    id: "ONB-105",
    customerId: "CUST-1009",
    propertyId: "PROP-214",
    expectedTenants: 20,
    status: "on_hold",
    tenantImportReviewed: false,
    importSnapshots: [],
    checklist: makeChecklist(
      ["property_details_received", "follow_up_required"],
      "2026-03-05",
    ),
    notes: [
      {
        id: "ONOTE-105-1",
        onboardingId: "ONB-105",
        content:
          "Owner requested pause while renovation of the third floor finishes. Existing property record preserved.",
        author: "BinRo Operator",
        createdAt: "2026-03-05",
      },
    ],
    verification: {
      confirmed: false,
      confirmedAt: null,
      confirmedBy: null,
      checks: {
        customerExists: true,
        propertyLinked: true,
        floorsAndRoomsConfigured: true,
        bedsConfigured: true,
        tenantImportReviewed: false,
        bedAssignmentsValid: true,
        noCriticalErrors: true,
      },
    },
    createdAt: "2026-02-26",
    updatedAt: "2026-03-05",
    completedAt: null,
  },
  {
    id: "ONB-106",
    customerId: "CUST-1012",
    propertyId: null,
    expectedTenants: 24,
    status: "not_started",
    tenantImportReviewed: false,
    importSnapshots: [],
    checklist: makeChecklist([], "2026-03-12"),
    notes: [
      {
        id: "ONOTE-106-1",
        onboardingId: "ONB-106",
        content:
          "New customer account registered. Kickoff call scheduled to gather property address and floor layout.",
        author: "BinRo Operator",
        createdAt: "2026-03-12",
      },
    ],
    verification: {
      confirmed: false,
      confirmedAt: null,
      confirmedBy: null,
      checks: {
        customerExists: true,
        propertyLinked: false,
        floorsAndRoomsConfigured: false,
        bedsConfigured: false,
        tenantImportReviewed: false,
        bedAssignmentsValid: false,
        noCriticalErrors: true,
      },
    },
    createdAt: "2026-03-12",
    updatedAt: "2026-03-12",
    completedAt: null,
  },
];
