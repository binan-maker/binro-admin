export type OnboardingStatus =
  | "not_started"
  | "in_progress"
  | "awaiting_verification"
  | "completed"
  | "on_hold"
  | "requires_attention";

export type OnboardingStage =
  | "customer_setup"
  | "property_setup"
  | "rooms_beds_setup"
  | "tenant_import"
  | "final_verification";

export type OnboardingChecklistKey =
  | "spreadsheet_received"
  | "property_details_received"
  | "room_info_received"
  | "bed_config_completed"
  | "tenant_import_completed"
  | "customer_setup_verified"
  | "follow_up_required";

export interface OnboardingChecklistItem {
  key: OnboardingChecklistKey;
  label: string;
  completed: boolean;
  updatedAt: string | null;
}

export interface OnboardingNote {
  id: string;
  onboardingId: string;
  content: string;
  author: string;
  createdAt: string; // ISO string or YYYY-MM-DD HH:mm
}

export interface OnboardingImportSnapshot {
  jobId: string;
  fileName: string;
  totalRows: number;
  importedCount: number;
  invalidCount: number;
  duplicateWarnings: number;
  reviewedAt: string;
}

export interface OnboardingVerificationChecks {
  customerExists: boolean;
  propertyLinked: boolean;
  floorsAndRoomsConfigured: boolean;
  bedsConfigured: boolean;
  tenantImportReviewed: boolean;
  bedAssignmentsValid: boolean;
  noCriticalErrors: boolean;
}

export interface OnboardingVerification {
  confirmed: boolean;
  confirmedAt: string | null;
  confirmedBy: string | null;
  checks: OnboardingVerificationChecks;
}

export interface OnboardingStageStatus {
  key: OnboardingStage;
  label: string;
  weight: number; // 20% each
  completed: boolean;
  valid: boolean;
  detail: string;
}

export interface OnboardingProgress {
  percentage: number; // 0..100
  completedStages: number;
  totalStages: number;
  currentStage: OnboardingStage;
  stages: readonly OnboardingStageStatus[];
  isValidForCompletion: boolean;
}

export interface OnboardingRecord {
  id: string;
  customerId: string;
  propertyId: string | null;
  expectedTenants: number | null;
  status: OnboardingStatus;
  tenantImportReviewed: boolean;
  importSnapshots: readonly OnboardingImportSnapshot[];
  checklist: readonly OnboardingChecklistItem[];
  notes: readonly OnboardingNote[];
  verification: OnboardingVerification;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface OnboardingSummary {
  total: number;
  notStarted: number;
  inProgress: number;
  awaitingVerification: number;
  completed: number;
  issues: number;
}

export type OnboardingSortField =
  | "id"
  | "customer"
  | "property"
  | "rooms"
  | "beds"
  | "tenants"
  | "progress"
  | "status"
  | "createdAt";
